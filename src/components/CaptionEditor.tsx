'use client';

import { CaptionSegment } from '@/lib/types';
import { formatTime, generateId } from '@/lib/utils';

interface CaptionEditorProps {
  segments: CaptionSegment[];
  currentTime: number;
  duration: number;
  onSegmentsChange: (segments: CaptionSegment[]) => void;
  onSeek: (time: number) => void;
}

export default function CaptionEditor({
  segments,
  currentTime,
  duration,
  onSegmentsChange,
  onSeek,
}: CaptionEditorProps) {
  const updateSegment = (id: string, updates: Partial<CaptionSegment>) => {
    onSegmentsChange(
      segments.map((seg) => (seg.id === id ? { ...seg, ...updates } : seg))
    );
  };

  const deleteSegment = (id: string) => {
    onSegmentsChange(segments.filter((seg) => seg.id !== id));
  };

  const addSegment = () => {
    const lastEnd = segments.length > 0 ? segments[segments.length - 1].end : 0;
    const newSeg: CaptionSegment = {
      id: generateId(),
      start: lastEnd,
      end: Math.min(lastEnd + 2, duration),
      text: 'New caption',
    };
    onSegmentsChange([...segments, newSeg]);
  };

  const splitSegment = (id: string) => {
    const idx = segments.findIndex((s) => s.id === id);
    if (idx === -1) return;
    const seg = segments[idx];
    const mid = (seg.start + seg.end) / 2;
    const words = seg.text.split(' ');
    const midWord = Math.ceil(words.length / 2);

    const first: CaptionSegment = {
      ...seg,
      end: mid,
      text: words.slice(0, midWord).join(' '),
    };
    const second: CaptionSegment = {
      id: generateId(),
      start: mid,
      end: seg.end,
      text: words.slice(midWord).join(' ') || 'Text',
    };

    const newSegments = [...segments];
    newSegments.splice(idx, 1, first, second);
    onSegmentsChange(newSegments);
  };

  const isActive = (seg: CaptionSegment) =>
    currentTime >= seg.start && currentTime <= seg.end;

  return (
    <div className="flex flex-col h-full">
      {/* Timeline bar */}
      <div className="px-4 py-3 border-b border-zinc-800">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-zinc-300">Captions</h3>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-500">
              {segments.length} segment{segments.length !== 1 ? 's' : ''}
            </span>
            <button
              onClick={addSegment}
              className="text-xs bg-violet-600 hover:bg-violet-500 text-white px-3 py-1 rounded-md transition-colors"
            >
              + Add
            </button>
          </div>
        </div>

        {/* Visual timeline */}
        <div className="relative h-8 bg-zinc-800 rounded-lg overflow-hidden cursor-pointer"
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width;
            onSeek(x * duration);
          }}
        >
          {segments.map((seg) => (
            <div
              key={seg.id}
              className={`absolute top-1 bottom-1 rounded transition-colors ${
                isActive(seg) ? 'bg-violet-500' : 'bg-violet-500/30'
              }`}
              style={{
                left: `${(seg.start / duration) * 100}%`,
                width: `${((seg.end - seg.start) / duration) * 100}%`,
              }}
            />
          ))}
          {/* Playhead */}
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-white z-10"
            style={{ left: `${(currentTime / duration) * 100}%` }}
          />
        </div>
      </div>

      {/* Segment list */}
      <div className="flex-1 overflow-y-auto">
        {segments.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-zinc-500 text-sm gap-2 py-12">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
            </svg>
            <p>No captions yet</p>
            <p className="text-xs text-zinc-600">Transcribe your video or add manually</p>
          </div>
        ) : (
          <div className="divide-y divide-zinc-800/50">
            {segments.map((seg, idx) => (
              <div
                key={seg.id}
                className={`px-4 py-3 transition-colors cursor-pointer ${
                  isActive(seg) ? 'bg-violet-500/10 border-l-2 border-violet-500' : 'hover:bg-zinc-800/50 border-l-2 border-transparent'
                }`}
                onClick={() => onSeek(seg.start)}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xs text-zinc-600 font-mono mt-1 shrink-0">
                    #{idx + 1}
                  </span>
                  <div className="flex-1 min-w-0">
                    <textarea
                      value={seg.text}
                      onChange={(e) =>
                        updateSegment(seg.id, { text: e.target.value })
                      }
                      onClick={(e) => e.stopPropagation()}
                      className="w-full bg-transparent text-white text-sm resize-none border border-transparent hover:border-zinc-700 focus:border-violet-500 rounded px-2 py-1 focus:outline-none transition-colors"
                      rows={1}
                    />
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="text"
                        value={formatTime(seg.start)}
                        onChange={(e) => {
                          const parts = e.target.value.split(':');
                          if (parts.length === 2) {
                            const [m, rest] = parts;
                            const [s] = rest.split('.');
                            const time = parseInt(m) * 60 + parseFloat(s + '.' + (rest.split('.')[1] || '0'));
                            if (!isNaN(time)) updateSegment(seg.id, { start: time });
                          }
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-mono text-zinc-400 bg-zinc-800/50 rounded px-2 py-0.5 w-20 border border-transparent focus:border-violet-500 focus:outline-none"
                      />
                      <span className="text-zinc-600 text-xs">→</span>
                      <input
                        type="text"
                        value={formatTime(seg.end)}
                        onChange={(e) => {
                          const parts = e.target.value.split(':');
                          if (parts.length === 2) {
                            const [m, rest] = parts;
                            const [s] = rest.split('.');
                            const time = parseInt(m) * 60 + parseFloat(s + '.' + (rest.split('.')[1] || '0'));
                            if (!isNaN(time)) updateSegment(seg.id, { end: time });
                          }
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs font-mono text-zinc-400 bg-zinc-800/50 rounded px-2 py-0.5 w-20 border border-transparent focus:border-violet-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        splitSegment(seg.id);
                      }}
                      className="p-1 rounded hover:bg-zinc-700 text-zinc-500 hover:text-zinc-300 transition-colors"
                      title="Split"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h8M8 12h8m-8 5h8" />
                      </svg>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteSegment(seg.id);
                      }}
                      className="p-1 rounded hover:bg-red-900/50 text-zinc-500 hover:text-red-400 transition-colors"
                      title="Delete"
                    >
                      <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
