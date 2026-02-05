'use client';

import { captionStyles } from '@/lib/caption-styles';

interface StylePickerProps {
  selectedStyleId: string;
  onStyleChange: (styleId: string) => void;
}

export default function StylePicker({ selectedStyleId, onStyleChange }: StylePickerProps) {
  return (
    <div className="p-4">
      <h3 className="text-sm font-semibold text-zinc-300 mb-3">Caption Style</h3>
      <div className="grid grid-cols-2 gap-2">
        {captionStyles.map((style) => (
          <button
            key={style.id}
            onClick={() => onStyleChange(style.id)}
            className={`relative p-3 rounded-lg border text-left transition-all ${
              selectedStyleId === style.id
                ? 'border-violet-500 bg-violet-500/10 ring-1 ring-violet-500/50'
                : 'border-zinc-700 bg-zinc-800/50 hover:border-zinc-600'
            }`}
          >
            {style.premium && (
              <span className="absolute top-1 right-1 text-[10px] bg-amber-500/20 text-amber-400 px-1.5 py-0.5 rounded-full font-medium">
                PRO
              </span>
            )}
            <span className="text-lg block mb-1">{style.preview}</span>
            <span className="text-sm font-medium text-white block">
              {style.name}
            </span>
            <span className="text-xs text-zinc-500 block mt-0.5 leading-tight">
              {style.description}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
