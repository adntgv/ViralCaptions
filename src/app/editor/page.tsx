'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import Header from '@/components/Header';
import VideoUpload from '@/components/VideoUpload';
import VideoPlayer from '@/components/VideoPlayer';
import CaptionEditor from '@/components/CaptionEditor';
import StylePicker from '@/components/StylePicker';
import ExportButton from '@/components/ExportButton';
import { CaptionSegment } from '@/lib/types';
import { getStyleById } from '@/lib/caption-styles';
import { transcribeWithWhisper } from '@/lib/transcribe';

export default function EditorPage() {
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [segments, setSegments] = useState<CaptionSegment[]>([]);
  const [selectedStyleId, setSelectedStyleId] = useState('tiktok-bold');
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcribeError, setTranscribeError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState('');
  const videoContainerRef = useRef<HTMLDivElement>(null);

  // Load API key from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('viralcaptions_apikey');
    if (saved) setApiKey(saved);
  }, []);

  // Save API key
  const handleApiKeyChange = useCallback((key: string) => {
    setApiKey(key);
    localStorage.setItem('viralcaptions_apikey', key);
  }, []);

  // Check for pending video from landing page
  useEffect(() => {
    const pending = sessionStorage.getItem('pendingVideo');
    if (pending) {
      try {
        const data = JSON.parse(pending);
        setVideoUrl(data.url);
        // We can't reconstruct the File object, but we store what we have
        sessionStorage.removeItem('pendingVideo');
      } catch {
        // ignore
      }
    }
  }, []);

  const handleVideoSelect = useCallback((file: File) => {
    if (videoUrl) URL.revokeObjectURL(videoUrl);
    const url = URL.createObjectURL(file);
    setVideoFile(file);
    setVideoUrl(url);
    setSegments([]);
    setTranscribeError(null);
  }, [videoUrl]);

  const handleTranscribe = useCallback(async () => {
    if (!videoFile) return;

    if (!apiKey) {
      setTranscribeError('Please set your OpenAI API key in Settings first.');
      return;
    }

    setIsTranscribing(true);
    setTranscribeError(null);

    try {
      const result = await transcribeWithWhisper(videoFile, apiKey);
      setSegments(result.segments);
    } catch (err) {
      setTranscribeError(err instanceof Error ? err.message : 'Transcription failed');
    } finally {
      setIsTranscribing(false);
    }
  }, [videoFile, apiKey]);

  const handleSeek = useCallback((time: number) => {
    setCurrentTime(time);
    // Find the video element and seek
    const video = document.querySelector('video');
    if (video) {
      video.currentTime = time;
    }
  }, []);

  const selectedStyle = getStyleById(selectedStyleId);

  // No video loaded — show upload
  if (!videoUrl) {
    return (
      <div className="flex flex-col min-h-screen">
        <Header apiKey={apiKey} onApiKeyChange={handleApiKeyChange} />
        <main className="flex-1 flex flex-col items-center justify-center p-6">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Start by uploading a video</h2>
            <p className="text-zinc-400">Drag & drop or click to browse</p>
          </div>
          <VideoUpload onVideoSelect={handleVideoSelect} />
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Header apiKey={apiKey} onApiKeyChange={handleApiKeyChange} />

      <main className="flex-1 flex overflow-hidden">
        {/* Left panel — Video preview */}
        <div className="flex-1 flex flex-col min-w-0 bg-zinc-950" ref={videoContainerRef}>
          <div className="flex-1 flex items-center justify-center p-4 overflow-hidden">
            <VideoPlayer
              videoUrl={videoUrl}
              segments={segments}
              style={selectedStyle}
              currentTime={currentTime}
              onTimeUpdate={setCurrentTime}
              onDurationChange={setDuration}
            />
          </div>

          {/* Transcribe controls */}
          <div className="px-4 py-3 border-t border-zinc-800 flex items-center gap-3 bg-zinc-900/50">
            <button
              onClick={handleTranscribe}
              disabled={isTranscribing || !videoFile}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2 ${
                isTranscribing
                  ? 'bg-zinc-800 text-zinc-400 cursor-wait'
                  : 'bg-violet-600 hover:bg-violet-500 text-white'
              }`}
            >
              {isTranscribing ? (
                <>
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Transcribing...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  </svg>
                  Transcribe with Whisper
                </>
              )}
            </button>

            <button
              onClick={() => {
                setVideoFile(null);
                if (videoUrl) URL.revokeObjectURL(videoUrl);
                setVideoUrl(null);
                setSegments([]);
              }}
              className="px-3 py-2 rounded-lg text-sm text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            >
              Change Video
            </button>

            {transcribeError && (
              <span className="text-xs text-red-400 ml-2">{transcribeError}</span>
            )}

            {!apiKey && (
              <span className="text-xs text-amber-400 ml-auto">
                ⚠ Set API key in Settings
              </span>
            )}
          </div>
        </div>

        {/* Right panel — Editor sidebar */}
        <div className="w-[380px] border-l border-zinc-800 bg-zinc-900 flex flex-col overflow-hidden shrink-0">
          {/* Style picker */}
          <div className="border-b border-zinc-800 overflow-y-auto max-h-[45%]">
            <StylePicker
              selectedStyleId={selectedStyleId}
              onStyleChange={setSelectedStyleId}
            />
          </div>

          {/* Caption editor */}
          <div className="flex-1 overflow-hidden flex flex-col min-h-0">
            <CaptionEditor
              segments={segments}
              currentTime={currentTime}
              duration={duration || 1}
              onSegmentsChange={setSegments}
              onSeek={handleSeek}
            />
          </div>

          {/* Export */}
          <ExportButton
            videoFile={videoFile}
            segments={segments}
            style={selectedStyle}
          />
        </div>
      </main>
    </div>
  );
}
