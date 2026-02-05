'use client';

import { useRouter } from 'next/navigation';
import { useState, useCallback } from 'react';
import Footer from '@/components/Footer';

export default function LandingPage() {
  const router = useRouter();
  const [dragOver, setDragOver] = useState(false);

  const handleFile = useCallback(
    (file: File) => {
      // Store file reference in sessionStorage as a data URL would be too large
      // Instead, we navigate to editor and let it handle upload
      const url = URL.createObjectURL(file);
      sessionStorage.setItem('pendingVideo', JSON.stringify({
        name: file.name,
        url,
        type: file.type,
        size: file.size,
      }));
      router.push('/editor');
    },
    [router]
  );

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('video/')) handleFile(file);
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero */}
      <main className="flex-1 flex flex-col">
        {/* Nav */}
        <nav className="w-full px-6 py-4 flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
              <span className="text-white text-lg font-bold">V</span>
            </div>
            <span className="text-xl font-bold text-white">
              Viral<span className="text-violet-400">Captions</span>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => router.push('/editor')}
              className="text-sm text-zinc-400 hover:text-white transition-colors"
            >
              Editor
            </button>
            <button className="text-sm bg-violet-600 hover:bg-violet-500 text-white px-4 py-2 rounded-lg transition-colors font-medium">
              Get Started — Free
            </button>
          </div>
        </nav>

        {/* Hero section */}
        <section className="flex-1 flex flex-col items-center justify-center px-6 pb-20">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="inline-flex items-center gap-2 bg-violet-500/10 border border-violet-500/20 rounded-full px-4 py-1.5 mb-6">
              <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
              <span className="text-sm text-violet-300">100% browser-based • No uploads</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] mb-6">
              Viral captions for{' '}
              <span className="bg-gradient-to-r from-violet-400 via-fuchsia-400 to-pink-400 bg-clip-text text-transparent">
                your videos
              </span>
            </h1>

            <p className="text-lg sm:text-xl text-zinc-400 max-w-2xl mx-auto leading-relaxed">
              Auto-transcribe short videos and generate trending caption styles.
              TikTok bold, Netflix subs, karaoke — export with burned-in captions in seconds.
            </p>
          </div>

          {/* Upload area */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => {
              const input = document.createElement('input');
              input.type = 'file';
              input.accept = 'video/*';
              input.onchange = (e) => {
                const file = (e.target as HTMLInputElement).files?.[0];
                if (file) handleFile(file);
              };
              input.click();
            }}
            className={`w-full max-w-xl mx-auto border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
              dragOver
                ? 'border-violet-500 bg-violet-500/10 scale-[1.02]'
                : 'border-zinc-700 hover:border-violet-500/50 bg-zinc-900/30'
            }`}
          >
            <div className="w-14 h-14 rounded-full bg-zinc-800 flex items-center justify-center mx-auto mb-4">
              <svg className="w-7 h-7 text-violet-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <p className="text-white font-semibold text-lg">Drop your video here to start</p>
            <p className="text-zinc-500 text-sm mt-1">MP4, MOV, WebM — up to 100MB</p>
          </div>

          {/* Features grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-20 max-w-4xl mx-auto w-full">
            {[
              {
                icon: '🎯',
                title: 'Auto Transcribe',
                desc: 'AI-powered speech-to-text with perfect timing',
              },
              {
                icon: '🎨',
                title: '8+ Styles',
                desc: 'TikTok bold, Netflix, karaoke, neon & more',
              },
              {
                icon: '⚡',
                title: 'Client-Side',
                desc: 'Everything runs in your browser. Zero uploads.',
              },
            ].map((f) => (
              <div
                key={f.title}
                className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6 text-center"
              >
                <span className="text-3xl block mb-3">{f.icon}</span>
                <h3 className="text-white font-semibold mb-1">{f.title}</h3>
                <p className="text-sm text-zinc-500">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* Pricing teaser */}
          <div className="mt-20 text-center">
            <p className="text-zinc-500 text-sm">
              <span className="text-white font-medium">Free:</span> 1 video/day with watermark •{' '}
              <span className="text-violet-400 font-medium">Pro $14/mo:</span> Unlimited + premium styles + no watermark
            </p>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
