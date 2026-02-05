'use client';

import { useCallback, useState } from 'react';
import { formatFileSize } from '@/lib/utils';

interface VideoUploadProps {
  onVideoSelect: (file: File) => void;
}

const MAX_SIZE = 100 * 1024 * 1024; // 100MB
const ACCEPTED_TYPES = ['video/mp4', 'video/quicktime', 'video/webm', 'video/x-msvideo'];

export default function VideoUpload({ onVideoSelect }: VideoUploadProps) {
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const validateAndSelect = useCallback(
    (file: File) => {
      setError(null);

      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError('Unsupported format. Please upload MP4, MOV, WebM, or AVI.');
        return;
      }

      if (file.size > MAX_SIZE) {
        setError(`File too large (${formatFileSize(file.size)}). Max size is 100MB.`);
        return;
      }

      onVideoSelect(file);
    },
    [onVideoSelect]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragOver(false);
      const file = e.dataTransfer.files[0];
      if (file) validateAndSelect(file);
    },
    [validateAndSelect]
  );

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file) validateAndSelect(file);
    },
    [validateAndSelect]
  );

  return (
    <div className="w-full max-w-2xl mx-auto">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
          transition-all duration-200 group
          ${
            dragOver
              ? 'border-violet-500 bg-violet-500/10 scale-[1.02]'
              : 'border-zinc-700 hover:border-zinc-500 bg-zinc-900/50'
          }
        `}
        onClick={() => document.getElementById('video-input')?.click()}
      >
        <input
          id="video-input"
          type="file"
          accept="video/mp4,video/quicktime,video/webm,video/x-msvideo"
          onChange={handleFileInput}
          className="hidden"
        />

        <div className="flex flex-col items-center gap-4">
          <div
            className={`w-16 h-16 rounded-full flex items-center justify-center transition-colors ${
              dragOver
                ? 'bg-violet-500/20 text-violet-400'
                : 'bg-zinc-800 text-zinc-400 group-hover:text-zinc-300'
            }`}
          >
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          </div>

          <div>
            <p className="text-lg font-semibold text-white">
              Drop your video here
            </p>
            <p className="text-sm text-zinc-400 mt-1">
              or click to browse
            </p>
          </div>

          <div className="flex items-center gap-3 text-xs text-zinc-500">
            <span>MP4, MOV, WebM</span>
            <span>•</span>
            <span>Up to 100MB</span>
            <span>•</span>
            <span>Max 5 min</span>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center">
          {error}
        </div>
      )}
    </div>
  );
}
