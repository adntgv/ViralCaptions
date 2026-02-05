import { CaptionSegment, TranscriptionResult } from './types';
import { generateId } from './utils';

export async function transcribeWithWhisper(
  file: File,
  apiKey: string
): Promise<TranscriptionResult> {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('apiKey', apiKey);

  const response = await fetch('/api/transcribe', {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({ error: 'Transcription failed' }));
    throw new Error(err.error || 'Transcription failed');
  }

  const data = await response.json();

  const segments: CaptionSegment[] = data.segments.map(
    (seg: { start: number; end: number; text: string }) => ({
      id: generateId(),
      start: seg.start,
      end: seg.end,
      text: seg.text.trim(),
    })
  );

  return { segments };
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export async function transcribeWithBrowserAPI(
  videoUrl: string
): Promise<TranscriptionResult> {
  return new Promise((resolve, reject) => {
    const w = window as any;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      reject(new Error('Browser Speech API not supported. Please use Chrome or provide a Whisper API key.'));
      return;
    }

    const audio = new Audio(videoUrl);
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    const segments: CaptionSegment[] = [];
    let startTime = 0;

    recognition.onresult = (event: any) => {
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          const text = event.results[i][0].transcript.trim();
          if (text) {
            const currentTime = audio.currentTime;
            segments.push({
              id: generateId(),
              start: startTime,
              end: currentTime,
              text,
            });
            startTime = currentTime;
          }
        }
      }
    };

    recognition.onend = () => {
      audio.pause();
      resolve({ segments });
    };

    recognition.onerror = (event: any) => {
      audio.pause();
      if (segments.length > 0) {
        resolve({ segments });
      } else {
        reject(new Error(`Speech recognition error: ${event.error}`));
      }
    };

    audio.oncanplay = () => {
      audio.play();
      recognition.start();
    };

    audio.onended = () => {
      recognition.stop();
    };

    audio.onerror = () => {
      reject(new Error('Failed to load audio from video'));
    };
  });
}
/* eslint-enable @typescript-eslint/no-explicit-any */
