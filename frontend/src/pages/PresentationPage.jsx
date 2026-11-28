import { useRef, useEffect } from 'react';
import { IconExternalLink, IconPresentation } from '@tabler/icons-react';
import { Button } from '../components/ui/Button';

export function PresentationPage() {
  const iframeRef = useRef(null);

  useEffect(() => {
    function handleKeyDown(e) {
      const iframe = iframeRef.current;
      if (!iframe || !iframe.contentWindow) return;

      if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Space') {
        e.preventDefault();
        iframe.contentWindow.postMessage('nextSlide', '*');
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        iframe.contentWindow.postMessage('prevSlide', '*');
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const openNewTab = () => {
    window.open('/presentation.html', '_blank');
  };

  return (
    <div className="h-[calc(100vh-56px)] flex flex-col bg-slate-900">
      {/* Presentation Top bar inside app */}
      <div className="h-12 bg-slate-950 border-b border-white/10 px-6 flex items-center justify-between text-white text-[13px]">
        <div className="flex items-center gap-2">
          <IconPresentation size={18} className="text-teal-400" />
          <span className="font-semibold">DevBoard Project Presentation Deck</span>
          <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-teal-500/20 text-teal-300 border border-teal-500/30">
            11 SLIDES • FINAL YEAR PROJECT
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-[12px] text-slate-400 hidden sm:inline">
            Presented by Manya, Rohit, Neeraz
          </span>
          <Button
            variant="secondary"
            onClick={openNewTab}
            className="text-[12px] py-1 px-3 bg-white/10 hover:bg-white/15 text-white border-white/20"
          >
            <IconExternalLink size={14} />
            Open in Full Tab
          </Button>
        </div>
      </div>

      {/* Embedded Slide Deck */}
      <div className="flex-1 w-full bg-slate-950">
        <iframe
          ref={iframeRef}
          src="/presentation.html"
          title="DevBoard Project Presentation"
          className="w-full h-full border-0"
        />
      </div>
    </div>
  );
}
