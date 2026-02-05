export default function Footer() {
  return (
    <footer className="border-t border-zinc-800 bg-zinc-950 py-6 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-zinc-500 text-sm">
          <div className="w-5 h-5 rounded bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center">
            <span className="text-white text-[10px] font-bold">V</span>
          </div>
          <span>ViralCaptions &copy; {new Date().getFullYear()}</span>
        </div>
        <div className="flex items-center gap-6 text-sm text-zinc-500">
          <span>All processing happens in your browser</span>
          <span className="hidden sm:inline">•</span>
          <span className="hidden sm:inline">No data leaves your device</span>
        </div>
      </div>
    </footer>
  );
}
