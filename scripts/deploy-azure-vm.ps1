# Automated Azure Ubuntu VM + Docker Compose Deployment Script for DevBoard (Azure for Students friendly)
param(
    [string]$ResourceGroup = "devboard-rg",
    [string]$Location = "centralindia",
    [string]$VmName = "devboard-vm",
    [string]$VmSize = "Standard_B2s",
    [string]$DnsLabel = "devboard-manya-$(Get-Random -Minimum 100 -Maximum 999)",
    [string]$RepoUrl = "https://github.com/Manya1810/devboard.git"
)

$ErrorActionPreference = "Stop"

Write-Host "[1/6] Verifying Azure CLI login..." -ForegroundColor Cyan
$account = az account show --output json 2>$null | ConvertFrom-Json
if (-not $account) {
    Write-Host "Please sign in to your Azure for Students account in the browser..." -ForegroundColor Yellow
    az login | Out-Null
    $account = az account show --output json | ConvertFrom-Json
}
Write-Host "Using Azure Subscription: $($account.name) ($($account.id))" -ForegroundColor Green

Write-Host "[2/6] Creating Resource Group '$ResourceGroup' in '$Location'..." -ForegroundColor Cyan
az group create --name $ResourceGroup --location $Location --output none

Write-Host "[3/6] Creating Ubuntu 22.04 VM '$VmName' ($VmSize) with Docker Compose cloud-init..." -ForegroundColor Cyan
$cloudInitPath = Join-Path $env:TEMP "devboard-cloud-init.yaml"
@"
#cloud-config
package_update: true
packages:
  - git
  - curl
  - ca-certificates
runcmd:
  - curl -fsSL https://get.docker.com | sh
  - usermod -aG docker azureuser
  - systemctl enable docker
  - systemctl start docker
  - mkdir -p /opt/devboard
  - git clone $RepoUrl /opt/devboard
  - cd /opt/devboard && cp .env.example .env && docker compose up -d --build
"@ | Set-Content -Path $cloudInitPath -Encoding UTF8

az vm create `
    --resource-group $ResourceGroup `
    --name $VmName `
    --image "Ubuntu2204" `
    --size $VmSize `
    --admin-username "azureuser" `
    --generate-ssh-keys `
    --public-ip-sku Standard `
    --public-ip-address-dns-name $DnsLabel `
    --custom-data $cloudInitPath `
    --output json | Out-Null

Write-Host "[4/6] Opening Firewall / NSG Ports (8080 Frontend, 8081 Backend)..." -ForegroundColor Cyan
az vm open-port --resource-group $ResourceGroup --name $VmName --port 8080 --priority 1001 --output none
az vm open-port --resource-group $ResourceGroup --name $VmName --port 8081 --priority 1002 --output none

Write-Host "[5/6] Fetching Public IP & DNS..." -ForegroundColor Cyan
$ipInfo = az vm show -d -g $ResourceGroup -n $VmName --query "{ip:publicIps,fqdn:fqdns}" --output json | ConvertFrom-Json

Write-Host "[6/6] Deployment initiated! Cloud-init is installing Docker and building DevBoard (takes ~3-4 minutes)." -ForegroundColor Green
Write-Host "  Public IP URL : http://$($ipInfo.ip):8080" -ForegroundColor Yellow
if ($ipInfo.fqdn) {
    Write-Host "  Public DNS URL: http://$($ipInfo.fqdn):8080" -ForegroundColor Yellow
}
Write-Host "  Backend API   : http://$($ipInfo.ip):8081/health" -ForegroundColor Cyan
Write-Host "  SSH Access    : ssh azureuser@$($ipInfo.ip)" -ForegroundColor Gray
