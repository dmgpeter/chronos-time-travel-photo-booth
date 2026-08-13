import React, { useState, useEffect } from "react";
import {
  Film,
  Download,
  Trash2,
  Plus,
  RefreshCw,
  Sparkles,
  Camera,
  Layers,
  Check,
  Palette,
  Type,
  ArrowLeft,
} from "lucide-react";
import { TimeTravelItem } from "../types";
import { renderPhotoStripCanvas, downloadDataUrl } from "../utils/canvasRenderer";
import { playClickSound } from "../utils/audio";
import confetti from "canvas-confetti";

interface PhotoStripBuilderProps {
  items: TimeTravelItem[];
  allHistory: TimeTravelItem[];
  onBackToBooth: () => void;
  onRemoveFromStrip: (id: string) => void;
  onAddFromHistory: (item: TimeTravelItem) => void;
}

type StripTheme = "classic" | "vintage-film" | "cyber" | "polaroid" | "victorian";

export const PhotoStripBuilder: React.FC<PhotoStripBuilderProps> = ({
  items,
  allHistory,
  onBackToBooth,
  onRemoveFromStrip,
  onAddFromHistory,
}) => {
  const [theme, setTheme] = useState<StripTheme>("classic");
  const [title, setTitle] = useState<string>("CHRONOS TIME-TRAVEL BOOTH");
  const [subtitle, setSubtitle] = useState<string>("TEMPORAL PASSPORT ARCHIVE");
  const [filter, setFilter] = useState<string>("normal");
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [rendering, setRendering] = useState<boolean>(false);

  // Generate preview whenever items or theme change
  useEffect(() => {
    let isMounted = true;
    if (items.length === 0) {
      setPreviewUrl(null);
      return;
    }

    setRendering(true);
    renderPhotoStripCanvas({
      items,
      theme,
      title,
      subtitle,
      filter,
    })
      .then((url) => {
        if (isMounted) {
          setPreviewUrl(url);
          setRendering(false);
        }
      })
      .catch((err) => {
        console.error("Failed to render strip:", err);
        if (isMounted) setRendering(false);
      });

    return () => {
      isMounted = false;
    };
  }, [items, theme, title, subtitle, filter]);

  const handleDownloadStrip = () => {
    if (!previewUrl) return;
    playClickSound();
    confetti({
      particleCount: 50,
      spread: 70,
      origin: { y: 0.6 },
    });
    downloadDataUrl(previewUrl, `chronos-photo-strip-${Date.now()}.png`);
  };

  const THEMES: { id: StripTheme; name: string; desc: string; badge: string }[] = [
    { id: "classic", name: "Classic Photobooth", desc: "Glossy white paper border", badge: "bg-slate-200 text-slate-800" },
    { id: "vintage-film", name: "35mm Filmstrip", desc: "Sprocket perforations & dark film", badge: "bg-stone-900 text-stone-300" },
    { id: "cyber", name: "Cyber Neon", desc: "Futuristic glowing neon lines", badge: "bg-cyan-950 text-cyan-300" },
    { id: "victorian", name: "Victorian Cabinet", desc: "Gold embossed ornate card", badge: "bg-amber-950 text-amber-300" },
    { id: "polaroid", name: "Polaroid Strip", desc: "Minimalist crisp frame", badge: "bg-slate-100 text-slate-900" },
  ];

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Top Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          id="strip-back-btn"
          onClick={() => {
            playClickSound();
            onBackToBooth();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-amber-400" />
          <span>Back to Photo Booth</span>
        </button>

        {previewUrl && (
          <button
            id="download-strip-top-btn"
            onClick={handleDownloadStrip}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all hover:scale-105"
          >
            <Download className="w-4 h-4" />
            <span>Download Photo Strip (PNG)</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Strip Preview Canvas */}
        <div className="lg:col-span-6 flex flex-col items-center">
          {items.length === 0 ? (
            <div className="w-full max-w-sm aspect-[1/2] rounded-3xl border-2 border-dashed border-slate-800 bg-slate-950/60 p-8 flex flex-col items-center justify-center text-center">
              <Film className="w-12 h-12 text-slate-600 mb-3" />
              <h4 className="text-sm font-semibold text-slate-300 mb-1">
                Your Photo Strip is Empty
              </h4>
              <p className="text-xs text-slate-500 mb-4 max-w-xs">
                Take photos across different historical eras in the booth, then combine them here!
              </p>
              <button
                id="empty-strip-start-btn"
                onClick={() => {
                  playClickSound();
                  onBackToBooth();
                }}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors"
              >
                Go to Time Booth
              </button>
            </div>
          ) : (
            <div className="relative w-full max-w-xs flex flex-col items-center">
              {rendering && (
                <div className="absolute inset-0 bg-slate-950/50 backdrop-blur-xs rounded-2xl flex items-center justify-center z-20">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900 text-amber-400 text-xs font-mono font-bold border border-slate-700">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    Rendering Strip...
                  </div>
                </div>
              )}

              {previewUrl && (
                <div className="rounded-2xl overflow-hidden shadow-2xl shadow-black/80 border border-slate-800 bg-black">
                  <img
                    src={previewUrl}
                    alt="Photo Strip"
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain max-h-[70vh]"
                  />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right Column: Customizer Controls & Slot Manager */}
        <div className="lg:col-span-6 space-y-5">
          {/* Theme Selector */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-amber-400" />
              Photo Strip Aesthetic Theme
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  id={`theme-btn-${t.id}`}
                  onClick={() => {
                    playClickSound();
                    setTheme(t.id);
                  }}
                  className={`p-3 rounded-2xl border text-left flex flex-col justify-between transition-all ${
                    theme === t.id
                      ? "bg-slate-800 border-amber-400 shadow-md ring-1 ring-amber-400/40"
                      : "bg-slate-950/70 border-slate-800 hover:border-slate-700"
                  }`}
                >
                  <span className="font-semibold text-xs text-slate-200">
                    {t.name}
                  </span>
                  <span className="text-[10px] text-slate-400 line-clamp-1 mt-1">
                    {t.desc}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Typography Customizer */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Type className="w-3.5 h-3.5 text-indigo-400" />
              Custom Header Text
            </h4>

            <div className="space-y-2">
              <input
                type="text"
                id="strip-header-title-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Strip Header (e.g. CHRONOS TIME BOOTH)"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs font-mono focus:outline-none focus:border-amber-400"
              />
              <input
                type="text"
                id="strip-header-subtitle-input"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Strip Subtitle (e.g. TEMPORAL PASSPORT ARCHIVE)"
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs font-mono focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>

          {/* Current Strip Shots List */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-emerald-400" />
                Active Photos in Strip ({items.length}/4)
              </h4>
            </div>

            <div className="space-y-2">
              {items.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-2.5 rounded-2xl bg-slate-950 border border-slate-800"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-5 h-5 rounded-full bg-slate-800 text-slate-300 font-mono text-[11px] flex items-center justify-center font-bold">
                      {idx + 1}
                    </span>
                    <img
                      src={item.transformedImage}
                      alt={item.eraName}
                      referrerPolicy="no-referrer"
                      className="w-10 h-10 rounded-xl object-cover border border-slate-700"
                    />
                    <div>
                      <h5 className="font-semibold text-xs text-slate-200">
                        {item.eraName}
                      </h5>
                      <p className="text-[10px] text-slate-400 font-mono">
                        {item.yearRange} • {item.role}
                      </p>
                    </div>
                  </div>

                  <button
                    id={`remove-strip-photo-${item.id}-btn`}
                    onClick={() => {
                      playClickSound();
                      onRemoveFromStrip(item.id);
                    }}
                    className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-950/30 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add More from Passport History */}
            {allHistory.length > items.length && items.length < 4 && (
              <div className="pt-2">
                <span className="text-[11px] font-mono text-slate-400 block mb-2">
                  Add another era from your passport history:
                </span>
                <div className="flex flex-wrap gap-2">
                  {allHistory
                    .filter((h) => !items.some((i) => i.id === h.id))
                    .map((historyItem) => (
                      <button
                        key={historyItem.id}
                        id={`add-history-to-strip-${historyItem.id}-btn`}
                        onClick={() => {
                          playClickSound();
                          onAddFromHistory(historyItem);
                        }}
                        className="flex items-center gap-2 p-1.5 pr-3 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs transition-colors"
                      >
                        <img
                          src={historyItem.transformedImage}
                          alt={historyItem.eraName}
                          referrerPolicy="no-referrer"
                          className="w-6 h-6 rounded-lg object-cover"
                        />
                        <span>{historyItem.eraName}</span>
                        <Plus className="w-3 h-3 text-amber-400" />
                      </button>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
