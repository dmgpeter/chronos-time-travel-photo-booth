import React from "react";
import { Clock, Sparkles, Volume2, VolumeX, Images, Film, HelpCircle } from "lucide-react";
import { isSoundEnabled, setSoundEnabled, playClickSound } from "../utils/audio";
import { AppView } from "../types";

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  savedCount: number;
  onOpenHelp: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  onNavigate,
  savedCount,
  onOpenHelp,
}) => {
  const [sound, setSound] = React.useState(isSoundEnabled());

  const toggleSound = () => {
    const next = !sound;
    setSound(next);
    setSoundEnabled(next);
    if (next) playClickSound();
  };

  return (
    <header className="sticky top-0 z-40 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 sm:px-6">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Brand / Logo */}
        <div
          id="brand-logo-btn"
          onClick={() => {
            playClickSound();
            onNavigate("booth");
          }}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 via-orange-500 to-indigo-600 p-[2px] shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-400 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-black tracking-wider text-xl text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400">
                CHRONOS
              </span>
              <span className="text-[10px] uppercase tracking-widest font-mono px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/30">
                PHOTO BOOTH
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Quantum Face-Insertion Across History
            </p>
          </div>
        </div>

        {/* View Switchers & Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            id="nav-booth-btn"
            onClick={() => {
              playClickSound();
              onNavigate("booth");
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              currentView === "booth"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span>Time Booth</span>
          </button>

          <button
            id="nav-strip-builder-btn"
            onClick={() => {
              playClickSound();
              onNavigate("strip-builder");
            }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              currentView === "strip-builder"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <Film className="w-4 h-4 text-indigo-400" />
            <span className="hidden sm:inline">Photo Strip</span>
            <span className="sm:hidden">Strips</span>
          </button>

          <button
            id="nav-gallery-btn"
            onClick={() => {
              playClickSound();
              onNavigate("gallery");
            }}
            className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-medium transition-colors ${
              currentView === "gallery"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                : "text-slate-300 hover:text-white hover:bg-slate-800/60"
            }`}
          >
            <Images className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Passport Log</span>
            <span className="sm:hidden">Log</span>
            {savedCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-500 text-slate-950 font-bold text-[11px]">
                {savedCount}
              </span>
            )}
          </button>

          <div className="h-5 w-[1px] bg-slate-800 mx-1 hidden sm:block" />

          {/* Sound Toggle */}
          <button
            id="sound-toggle-btn"
            onClick={toggleSound}
            aria-label={sound ? "Mute SFX" : "Unmute SFX"}
            className="p-2 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-800/70 transition-colors"
            title={sound ? "Audio SFX On" : "Audio SFX Muted"}
          >
            {sound ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
          </button>

          {/* Help button */}
          <button
            id="help-modal-trigger-btn"
            onClick={() => {
              playClickSound();
              onOpenHelp();
            }}
            aria-label="How it works"
            className="p-2 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-800/70 transition-colors"
            title="How Time-Travel Works"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
