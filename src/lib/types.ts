export interface CaptionSegment {
  id: string;
  start: number; // seconds
  end: number;   // seconds
  text: string;
}

export interface CaptionStyle {
  id: string;
  name: string;
  description: string;
  preview: string; // emoji or icon
  fontFamily: string;
  fontSize: number; // px
  fontWeight: number;
  color: string;
  backgroundColor: string;
  backgroundOpacity: number;
  textShadow: string;
  position: 'center' | 'bottom' | 'top';
  padding: string;
  borderRadius: number;
  textTransform: 'none' | 'uppercase' | 'lowercase';
  animation: 'none' | 'fade' | 'slide' | 'pop' | 'karaoke';
  strokeColor?: string;
  strokeWidth?: number;
  gradient?: string;
  premium?: boolean;
}

export interface ProjectState {
  videoFile: File | null;
  videoUrl: string | null;
  segments: CaptionSegment[];
  selectedStyleId: string;
  isTranscribing: boolean;
  isExporting: boolean;
  exportProgress: number;
  currentTime: number;
  duration: number;
  apiKey: string;
}

export interface TranscriptionResult {
  segments: CaptionSegment[];
}

export interface WhisperSegment {
  id: number;
  start: number;
  end: number;
  text: string;
}

export interface WhisperResponse {
  text: string;
  segments: WhisperSegment[];
}
