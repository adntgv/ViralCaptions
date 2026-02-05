'use client';

import { useState } from 'react';
import { CaptionSegment, CaptionStyle } from '@/lib/types';

interface ExportButtonProps {
  videoFile: File | null;
  segments: CaptionSegment[];
  style: CaptionStyle;
  disabled?: boolean;
}

export default function ExportButton({
  videoFile,
  segments,
  style,
  disabled,
}: ExportButtonProps) {
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleExport = async () => {
    if (!videoFile || segments.length === 0) return;

    setIsExporting(true);
    setProgress(0);
    setError(null);

    try {
      // Lazy load FFmpeg
      const { exportVideo } = await import('@/lib/ffmpeg');

      const blob = await exportVideo(videoFile, segments, style, (p) => {
        setProgress(p);
      });

      // Download
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `viralcaptions_${Date.now()}.mp4`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Export failed:', err);
      setError(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="p-4 border-t border-zinc-800">
      {error && (
        <div className="mb-3 p-2 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs">
          {error}
        </div>
      )}

      <button
        onClick={handleExport}
        disabled={disabled || isExporting || !videoFile || segments.length === 0}
        className={`w-full py-3 px-4 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2 ${
          isExporting
            ? 'bg-violet-600/50 text-violet-300 cursor-wait'
            : disabled || !videoFile || segments.length === 0
            ? 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-violet-600 to-fuchsia-600 hover:from-violet-500 hover:to-fuchsia-500 text-white shadow-lg shadow-violet-500/25'
        }`}
      >
        {isExporting ? (
          <>
            <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
              />
            </svg>
            Exporting... {progress}%
          </>
        ) : (
          <>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Export Video
          </>
        )}
      </button>

      {isExporting && (
        <div className="mt-2 w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-violet-500 to-fuchsia-500 transition-all duration-300 rounded-full"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <p className="text-[10px] text-zinc-600 text-center mt-2">
        Powered by FFmpeg WASM • Processed in your browser
      </p>
    </div>
  );
}
