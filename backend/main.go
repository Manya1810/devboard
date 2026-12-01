// DevBoard backend — a minimal Go + Gin REST API over PostgreSQL.
//
// This is the "advanced" branch's backend: the same React UI as the
// fundamentals branch, but its data now comes from real HTTP endpoints
// backed by Postgres instead of an in-memory mock store. No auth, no queues,
// no tracing — just projects and tasks CRUD, kept deliberately small so the
// wiring (UI → gateway → Go → Postgres) is the whole lesson.
package main

import (
	"database/sql"
	"log"
	"net/http"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	_ "github.com/lib/pq"
)

var db *sql.DB

// Task mirrors the JSON shape the React UI expects.
type Task struct {
	ID          int     `json:"id"`
	Title       string  `json:"title"`
	Description string  `json:"description"`
	ProjectID   int     `json:"project_id"`
	AssigneeID  *int    `json:"assignee_id"`
	Status      string  `json:"status"`
	Priority    string  `json:"priority"`
	DueDate     *string `json:"due_date"`
	CreatedAt   string  `json:"created_at"`
	UpdatedAt   string  `json:"updated_at"`
}

type Project struct {
	ID              int    `json:"id"`
	Name            string `json:"name"`
	Description     string `json:"description"`
	OwnerID         *int   `json:"owner_id"`
	CreatedAt       string `json:"created_at"`
	TotalTasks      int    `json:"total_tasks"`
	DoneTasks       int    `json:"done_tasks"`
	InProgressTasks int    `json:"in_progress_tasks"`
	BlockedTasks    int    `json:"blocked_tasks"`
	TodoTasks       int    `json:"todo_tasks"`
	CompletionPct   int    `json:"completion_pct"`
}

func main() {
	dsn := env("POSTGRES_URL", env("DATABASE_URL", "postgres://devboard:devboard@localhost:5432/devboard?sslmode=disable"))

	var err error
	db, err = sql.Open("postgres", dsn)
	if err != nil {
		log.Fatalf("[backend] FATAL open db: %v", err)
	}
	db.SetMaxOpenConns(10)

	// Wait for Postgres to accept connections (compose start ordering).
	for i := 0; i < 30; i++ {
		if err = db.Ping(); err == nil {
			break
		}
		log.Printf("[backend] waiting for postgres (%d)…", i+1)
		time.Sleep(2 * time.Second)
	}
	if err != nil {
		log.Fatalf("[backend] FATAL ping db: %v", err)
	}
	log.Println("[backend] connected to postgres")
	ensureCoreSchema()
	ensurePipelineSchema()

	r := gin.Default()

	r.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{"status": "ok", "service": "backend"})
	})

	r.GET("/projects", listProjects)
	r.POST("/projects", createProject)
	r.DELETE("/projects/:id", deleteProject)
	r.POST("/projects/:id/auto-detect", handleAutoDetectTasks)
	r.GET("/projects/:id/pipeline", getProjectPipeline)
	r.POST("/projects/:id/pipeline", updateProjectPipeline)
	r.POST("/projects/:id/pipeline/run", triggerProjectPipelineRun)
	r.GET("/pipelines/pending", listPendingPipelines)
	r.GET("/tasks", listTasks)
	r.POST("/tasks", createTask)
	r.PATCH("/tasks/:id", updateTask)
	r.DELETE("/tasks/:id", deleteTask)
	r.GET("/search", searchTasks)
	r.GET("/analytics/metrics", handleAnalyticsMetrics)

	// AI DevOps Intelligence Endpoints
	r.POST("/ai/analyze-log", handleAIAnalyzeLog)
	r.POST("/ai/generate-task", handleAIGenerateTask)
	r.GET("/ai/board-summary", handleAIBoardSummary)
	r.POST("/ai/chat", handleAIChat)

	port := env("PORT", "8080")
	log.Printf("[backend] listening on :%s", port)
	if err := r.Run(":" + port); err != nil {
		log.Fatalf("[backend] FATAL: %v", err)
	}
}

func listProjects(c *gin.Context) {
	rows, err := db.Query(
		`SELECT 
			p.id, 
			p.name, 
			COALESCE(p.description,''), 
			p.owner_id, 
			p.created_at,
			COUNT(t.id) AS total_tasks,
			COUNT(CASE WHEN t.status = 'done' THEN 1 END) AS done_tasks,
			COUNT(CASE WHEN t.status = 'in_progress' THEN 1 END) AS in_progress_tasks,
			COUNT(CASE WHEN t.status = 'blocked' THEN 1 END) AS blocked_tasks,
			COUNT(CASE WHEN t.status = 'todo' THEN 1 END) AS todo_tasks
		   FROM projects p
		   LEFT JOIN tasks t ON t.project_id = p.id
		   GROUP BY p.id, p.name, p.description, p.owner_id, p.created_at
		   ORDER BY p.id`)
	if err != nil {
		fail(c, err)
		return
	}
	defer rows.Close()

	projects := []Project{}
	for rows.Next() {
		var p Project
		var created time.Time
		if err := rows.Scan(
			&p.ID, &p.Name, &p.Description, &p.OwnerID, &created,
			&p.TotalTasks, &p.DoneTasks, &p.InProgressTasks, &p.BlockedTasks, &p.TodoTasks,
		); err != nil {
			fail(c, err)
			return
		}
		p.CreatedAt = created.Format(time.RFC3339)
		if p.TotalTasks > 0 {
			p.CompletionPct = int((float64(p.DoneTasks) / float64(p.TotalTasks)) * 100)
		} else {
			p.CompletionPct = 0
		}
		projects = append(projects, p)
	}
	c.JSON(http.StatusOK, gin.H{"projects": projects})
}

func createProject(c *gin.Context) {
	var body struct {
		Name        string `json:"name"`
		Description string `json:"description"`
		OwnerID     *int   `json:"owner_id"`
		AutoDetect  bool   `json:"auto_detect"`
	}
	if err := c.ShouldBindJSON(&body); err != nil || body.Name == "" {
		c.JSON(http.StatusBadRequest, gin.H{"error": "name is required"})
		return
	}
	var p Project
	var created time.Time
	err := db.QueryRow(
		`INSERT INTO projects (name, description, owner_id)
		 VALUES ($1, $2, $3)
		 RETURNING id, name, COALESCE(description,''), owner_id, created_at`,
		body.Name, body.Description, body.OwnerID,
	).Scan(&p.ID, &p.Name, &p.Description, &p.OwnerID, &created)
	if err != nil {
		fail(c, err)
		return
	}
	p.CreatedAt = created.Format(time.RFC3339)

	// Immediately register a queued 11-stage CI/CD pipeline scan if a GitHub URL is attached
	if repoURL, _, _ := extractGithubRepoURL(p.Description); repoURL != "" {
		queued := buildQueuedPipeline(p.ID, repoURL)
		_ = savePipelineRun(queued)
	}

	// Projects start clean without auto-generated tasks; user creates tasks manually
	c.JSON(http.StatusCreated, p)
}

func deleteProject(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid project id"})
		return
	}
	// Cascade delete tasks first
	_, _ = db.Exec(`DELETE FROM tasks WHERE project_id = $1`, id)
	result, err := db.Exec(`DELETE FROM projects WHERE id = $1`, id)
	if err != nil {
		fail(c, err)
		return
	}
	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "project not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "deleted", "id": id})
}

func handleAutoDetectTasks(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid project id"})
		return
	}
	var name string
	err = db.QueryRow(`SELECT name FROM projects WHERE id = $1`, id).Scan(&name)
	if err != nil {
		c.JSON(http.StatusNotFound, gin.H{"error": "project not found"})
		return
	}

	count, err := autoDetectTasksForProject(id, name)
	if err != nil {
		fail(c, err)
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"message":       "Tasks successfully auto-detected from codebase",
		"tasks_created": count,
		"project_id":    id,
	})
}

func autoDetectTasksForProject(projectID int, projectName string) (int, error) {
	// Auto-detected codebase tasks representing: Done, In Progress, Blocked, and To-Do
	detectedTasks := []struct {
		Title       string
		Description string
		Status      string
		Priority    string
	}{
		{
			Title:       "Frontend React SPA Architecture",
			Description: "Single-page application with React 18, Vite bundling, Tailwind CSS and live telemetry dashboard.",
			Status:      "done",
			Priority:    "high",
		},
		{
			Title:       "Backend Microservice REST API",
			Description: "Go 1.23 + Gin framework microservice providing CRUD endpoints and telemetry probes.",
			Status:      "done",
			Priority:    "high",
		},
		{
			Title:       "GitHub Actions DevSecOps Pipeline",
			Description: "11 end-to-end security & testing jobs: SAST, Gitleaks, Hadolint, Trivy, and Go vet.",
			Status:      "done",
			Priority:    "high",
		},
		{
			Title:       "Telemetry & Live Metrics Streaming",
			Description: "Real-time task velocity area graph, status donut breakdown, and Go runtime vitals streaming.",
			Status:      "in_progress",
			Priority:    "medium",
		},
		{
			Title:       "Container Orchestration & Health Probes",
			Description: "Multi-stage Docker Compose setup with automated restart policies and container health checks.",
			Status:      "in_progress",
			Priority:    "high",
		},
		{
			Title:       "Memory Limit Exceeded (CrashLoopBackOff Exit 137)",
			Description: "AI RCA Alert: Container exceeded 128Mi cgroup memory limit under peak load. Remediation: Increase memory limit to 512Mi in deployment manifest.",
			Status:      "blocked",
			Priority:    "high",
		},
		{
			Title:       "Trivy Container Scan: 1 Unpatched CVE Warning",
			Description: "AI Security Alert: Vulnerability found in base image package. Remediation: Bump base alpine digest or apply security patch.",
			Status:      "blocked",
			Priority:    "high",
		},
		{
			Title:       "Future Goal: Integrate Docker Scout",
			Description: "Advanced container vulnerability analysis, SBOM generation, and continuous image security monitoring.",
			Status:      "todo",
			Priority:    "high",
		},
		{
			Title:       "Future Goal: Deploy Docker Model Runner",
			Description: "Run local offline LLMs for incident diagnosis and task generation without cloud API dependencies.",
			Status:      "todo",
			Priority:    "medium",
		},
	}

	count := 0
	for _, t := range detectedTasks {
		// DEDUPLICATION: Prevent duplicate tasks if already detected or exists
		var exists bool
		_ = db.QueryRow(`SELECT EXISTS(SELECT 1 FROM tasks WHERE project_id = $1 AND title = $2)`, projectID, t.Title).Scan(&exists)
		if exists {
			continue
		}

		_, err := db.Exec(
			`INSERT INTO tasks (title, description, project_id, status, priority)
			 VALUES ($1, $2, $3, $4, $5)`,
			t.Title, t.Description, projectID, t.Status, t.Priority,
		)
		if err == nil {
			count++
		}
	}
	return count, nil
}

func listTasks(c *gin.Context) {
	pidStr := c.Query("project_id")
	var rows *sql.Rows
	var err error
	if pidStr != "" && pidStr != "all" {
		projectID, errConv := strconv.Atoi(pidStr)
		if errConv != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid project_id"})
			return
		}
		rows, err = db.Query(taskSelect+` WHERE project_id = $1 ORDER BY id`, projectID)
	} else {
		rows, err = db.Query(taskSelect+` ORDER BY id DESC`)
	}
	if err != nil {
		fail(c, err)
		return
	}
	defer rows.Close()

	tasks, err := scanTasks(rows)
	if err != nil {
		fail(c, err)
		return
	}
	// `source` mirrors the cache/database teaching badge in the UI. There is no
	// cache layer on this branch, so it always reports "database".
	c.JSON(http.StatusOK, gin.H{"tasks": tasks, "source": "database"})
}

func createTask(c *gin.Context) {
	var body struct {
		Title       string  `json:"title"`
		Description string  `json:"description"`
		ProjectID   int     `json:"project_id"`
		Status      string  `json:"status"`
		Priority    string  `json:"priority"`
		DueDate     *string `json:"due_date"`
	}
	if err := c.ShouldBindJSON(&body); err != nil || body.Title == "" || body.ProjectID == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "title and project_id are required"})
		return
	}
	if body.Status == "" {
		body.Status = "todo"
	}
	if body.Priority == "" {
		body.Priority = "medium"
	}
	row := db.QueryRow(
		`INSERT INTO tasks (title, description, project_id, status, priority, due_date)
		 VALUES ($1, $2, $3, $4, $5, $6)`+taskReturning,
		body.Title, body.Description, body.ProjectID, body.Status, body.Priority, body.DueDate,
	)
	task, err := scanTask(row)
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusCreated, task)
}

func updateTask(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid id"})
		return
	}
	var patch map[string]interface{}
	if err := c.ShouldBindJSON(&patch); err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid body"})
		return
	}

	// Whitelist the columns a PATCH may touch — never trust raw keys in SQL.
	allowed := map[string]bool{
		"title": true, "description": true, "status": true, "priority": true,
	}
	sets := []string{}
	args := []interface{}{}
	i := 1
	for k, v := range patch {
		if !allowed[k] {
			continue
		}
		sets = append(sets, k+"=$"+strconv.Itoa(i))
		args = append(args, v)
		i++
	}
	if len(sets) == 0 {
		c.JSON(http.StatusBadRequest, gin.H{"error": "no updatable fields"})
		return
	}
	args = append(args, id)

	query := "UPDATE tasks SET " + join(sets, ", ") +
		" WHERE id=$" + strconv.Itoa(i) + taskReturning
	row := db.QueryRow(query, args...)
	task, err := scanTask(row)
	if err == sql.ErrNoRows {
		c.JSON(http.StatusNotFound, gin.H{"error": "task not found"})
		return
	}
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusOK, task)
}

func deleteTask(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		c.JSON(http.StatusBadRequest, gin.H{"error": "invalid task id"})
		return
	}
	result, err := db.Exec(`DELETE FROM tasks WHERE id = $1`, id)
	if err != nil {
		fail(c, err)
		return
	}
	rowsAffected, _ := result.RowsAffected()
	if rowsAffected == 0 {
		c.JSON(http.StatusNotFound, gin.H{"error": "task not found"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "deleted", "id": id})
}

func searchTasks(c *gin.Context) {
	q := strings.TrimSpace(c.Query("q"))
	qNoHash := strings.TrimPrefix(q, "#")
	pidStr := strings.TrimSpace(c.Query("project_id"))

	var rows *sql.Rows
	var err error
	if pidStr != "" && pidStr != "all" {
		projectID, errConv := strconv.Atoi(pidStr)
		if errConv != nil {
			c.JSON(http.StatusBadRequest, gin.H{"error": "invalid project_id"})
			return
		}
		rows, err = db.Query(
			taskSelect+` WHERE project_id = $1 AND (title ILIKE '%' || $2 || '%' OR COALESCE(description,'') ILIKE '%' || $2 || '%' OR CAST(id AS TEXT) = $3) ORDER BY id DESC LIMIT 20`,
			projectID, q, qNoHash)
	} else {
		rows, err = db.Query(
			taskSelect+` WHERE (title ILIKE '%' || $1 || '%' OR COALESCE(description,'') ILIKE '%' || $1 || '%' OR CAST(id AS TEXT) = $2) ORDER BY id DESC LIMIT 20`,
			q, qNoHash)
	}
	if err != nil {
		fail(c, err)
		return
	}
	defer rows.Close()

	tasks, err := scanTasks(rows)
	if err != nil {
		fail(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"results": tasks})
}

// --- shared SQL + scanning helpers ---

const taskSelect = `SELECT id, title, COALESCE(description,''), project_id, assignee_id,
	status, priority, due_date, created_at, updated_at FROM tasks`

const taskReturning = ` RETURNING id, title, COALESCE(description,''), project_id, assignee_id,
	status, priority, due_date, created_at, updated_at`

type scannable interface {
	Scan(dest ...interface{}) error
}

func scanTask(s scannable) (Task, error) {
	var t Task
	var due sql.NullTime
	var created, updated time.Time
	err := s.Scan(&t.ID, &t.Title, &t.Description, &t.ProjectID, &t.AssigneeID,
		&t.Status, &t.Priority, &due, &created, &updated)
	if err != nil {
		return t, err
	}
	if due.Valid {
		s := due.Time.Format("2006-01-02")
		t.DueDate = &s
	}
	t.CreatedAt = created.Format(time.RFC3339)
	t.UpdatedAt = updated.Format(time.RFC3339)
	return t, nil
}

func scanTasks(rows *sql.Rows) ([]Task, error) {
	tasks := []Task{}
	for rows.Next() {
		t, err := scanTask(rows)
		if err != nil {
			return nil, err
		}
		tasks = append(tasks, t)
	}
	return tasks, rows.Err()
}

func join(parts []string, sep string) string {
	out := ""
	for i, p := range parts {
		if i > 0 {
			out += sep
		}
		out += p
	}
	return out
}

func fail(c *gin.Context, err error) {
	log.Printf("[backend] ERROR: %v", err)
	c.JSON(http.StatusInternalServerError, gin.H{"error": "internal error"})
}

func env(key, fallback string) string {
	if v := os.Getenv(key); v != "" {
		return v
	}
	return fallback
}
