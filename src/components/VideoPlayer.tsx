'use client';

import { useRef, useEffect, useMemo } from 'react';
import { CaptionSegment, CaptionStyle } from '@/lib/types';

interface VideoPlayerProps {
  videoUrl: string;
  segments: CaptionSegment[];
  style: CaptionStyle;
  currentTime: number;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  onPlay?: () => void;
  onPause?: () => void;
}

export default function VideoPlayer({
  videoUrl,
  segments,
  style,
  currentTime,
  onTimeUpdate,
  onDurationChange,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);

  const activeSegment = useMemo(() => {
    return segments.find(
      (seg) => currentTime >= seg.start && currentTime <= seg.end
    );
  }, [segments, currentTime]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handleTimeUpdate = () => onTimeUpdate(video.currentTime);
    const handleDurationChange = () => onDurationChange(video.duration);

    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('loadedmetadata', handleDurationChange);

    return () => {
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('loadedmetadata', handleDurationChange);
    };
  }, [onTimeUpdate, onDurationChange]);

  const captionStyles = useMemo(() => {
    const base: React.CSSProperties = {
      fontFamily: style.fontFamily,
      fontSize: `${style.fontSize * 0.5}px`,
      fontWeight: style.fontWeight,
      color: style.color,
      padding: style.padding,
      borderRadius: `${style.borderRadius}px`,
      textTransform: style.textTransform as React.CSSProperties['textTransform'],
      textShadow: style.textShadow,
      maxWidth: '90%',
      textAlign: 'center' as const,
      lineHeight: 1.3,
      wordBreak: 'break-word' as const,
    };

    if (style.backgroundColor !== 'transparent' && style.backgroundOpacity > 0) {
      base.backgroundColor = style.backgroundColor;
      base.opacity = undefined;
      // Apply background with opacity
      const hex = style.backgroundColor.replace('#', '');
      const r = parseInt(hex.slice(0, 2), 16);
      const g = parseInt(hex.slice(2, 4), 16);
      const b = parseInt(hex.slice(4, 6), 16);
      base.backgroundColor = `rgba(${r}, ${g}, ${b}, ${style.backgroundOpacity})`;
    }

    if (style.strokeColor && style.strokeWidth) {
      const sw = style.strokeWidth;
      const sc = style.strokeColor;
      base.WebkitTextStroke = `${sw}px ${sc}`;
      base.paintOrder = 'stroke fill';
    }

    if (style.gradient) {
      base.backgroundImage = style.gradient;
      base.WebkitBackgroundClip = 'text';
      base.WebkitTextFillColor = 'transparent';
      base.backgroundClip = 'text';
    }

    return base;
  }, [style]);

  const positionClass = useMemo(() => {
    switch (style.position) {
      case 'top':
        return 'top-8';
      case 'center':
        return 'top-1/2 -translate-y-1/2';
      case 'bottom':
      default:
        return 'bottom-12';
    }
  }, [style.position]);

  const animationClass = useMemo(() => {
    switch (style.animation) {
      case 'pop':
        return 'animate-caption-pop';
      case 'slide':
        return 'animate-caption-slide';
      case 'fade':
        return 'animate-caption-fade';
      default:
        return '';
    }
  }, [style.animation]);

  return (
    <div className="relative bg-black rounded-xl overflow-hidden aspect-[9/16] max-h-[70vh] mx-auto">
      <video
        ref={videoRef}
        src={videoUrl}
        className="w-full h-full object-contain"
        controls
        playsInline
      />

      {/* Caption overlay */}
      {activeSegment && (
        <div
          className={`absolute left-0 right-0 flex justify-center px-4 pointer-events-none ${positionClass}`}
        >
          <div
            key={activeSegment.id}
            className={animationClass}
            style={captionStyles}
          >
            {activeSegment.text}
          </div>
        </div>
      )}
    </div>
  );
}
