import React, { useState, useRef } from "react";
import {
  Download,
  Share2,
  Sparkles,
  RefreshCw,
  Sliders,
  Film,
  Layers,
  Wand2,
  BookOpen,
  Check,
  ArrowLeft,
  Copy,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Loader2,
  Split,
} from "lucide-react";
import { TimeTravelItem } from "../types";
import { PHOTO_FILTERS } from "../data/eras";
import { downloadDataUrl, renderComparisonCanvas } from "../utils/canvasRenderer";
import { playClickSound, playTimeWarpSound } from "../utils/audio";
import confetti from "canvas-confetti";

interface ResultViewerProps {
  item: TimeTravelItem;
  onBackToBooth: () => void;
  onAddToStrip: (item: TimeTravelItem) => void;
  onTimeTravelAgain: (eraId?: string) => void;
  onUpdateItem: (updated: TimeTravelItem) => void;
}

export const ResultViewer: React.FC<ResultViewerProps> = ({
  item,
  onBackToBooth,
  onAddToStrip,
  onTimeTravelAgain,
  onUpdateItem,
}) => {
  const [activeFilter, setActiveFilter] = useState<string>("normal");
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [sliderPos, setSliderPos] = useState<number>(50);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [editPrompt, setEditPrompt] = useState<string>("");
  const [editLoading, setEditLoading] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);
  const [addedToStrip, setAddedToStrip] = useState<boolean>(false);

  const containerRef = useRef<HTMLDivElement | null>(null);

  const activeFilterObj = PHOTO_FILTERS.find((f) => f.id === activeFilter) || PHOTO_FILTERS[0];

  // Trigger celebratory confetti on initial load
  React.useEffect(() => {
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
      colors: ["#F59E0B", "#F97316", "#6366F1", "#10B981"],
    });
  }, []);

  // Handle Before/After slider dragging
  const handleSliderMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const clientX = "touches" in e ? e.touches[0].clientX : e.clientX;
    const offset = clientX - rect.left;
    const percentage = Math.max(0, Math.min(100, (offset / rect.width) * 100));
    setSliderPos(percentage);
  };

  // Handle Edit with Gemini 3.1 Flash Image Preview
  const handleApplyEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editPrompt.trim()) return;

    setEditLoading(true);
    playClickSound();

    try {
      const resp = await fetch("/api/edit-time-travel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentImageBase64: item.transformedImage,
          originalFaceBase64: item.originalImage,
          editPrompt: editPrompt.trim(),
        }),
      });

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || "Failed to edit image");
      }

      playTimeWarpSound();
      const updatedItem: TimeTravelItem = {
        ...item,
        transformedImage: data.imageUrl,
        editHistory: [
          ...(item.editHistory || []),
          {
            prompt: editPrompt,
            imageUrl: data.imageUrl,
            timestamp: Date.now(),
          },
        ],
      };

      onUpdateItem(updatedItem);
      setIsEditing(false);
      setEditPrompt("");
    } catch (err: any) {
      alert(`Edit failed: ${err.message}`);
    } finally {
      setEditLoading(false);
    }
  };

  // Download high-res portrait
  const handleDownloadPortrait = () => {
    playClickSound();
    downloadDataUrl(
      item.transformedImage,
      `chronos-${item.eraName.toLowerCase().replace(/\s+/g, "-")}-${Date.now()}.png`
    );
  };

  // Download Side-by-Side Comparison Card
  const handleDownloadComparison = async () => {
    playClickSound();
    try {
      const cardUrl = await renderComparisonCanvas({
        originalUrl: item.originalImage,
        transformedUrl: item.transformedImage,
        eraName: item.eraName,
        yearRange: item.yearRange,
        role: item.role,
      });
      downloadDataUrl(
        cardUrl,
        `chronos-comparison-${item.eraName.toLowerCase().replace(/\s+/g, "-")}.png`
      );
    } catch (e) {
      console.error("Comparison render failed:", e);
    }
  };

  // Copy shareable summary
  const handleCopySummary = () => {
    playClickSound();
    const text = `⏳ I just time-traveled to ${item.eraName} (${item.yearRange}) as a ${item.role} using Chronos Time-Travel Photo Booth!`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Top Back & Action Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          id="back-to-booth-btn"
          onClick={() => {
            playClickSound();
            onBackToBooth();
          }}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-800 text-xs font-semibold transition-colors"
        >
          <ArrowLeft className="w-4 h-4 text-amber-400" />
          <span>New Time Jump</span>
        </button>

        <div className="flex items-center gap-2">
          {/* Comparison Mode Toggle */}
          <button
            id="toggle-comparison-mode-btn"
            onClick={() => {
              playClickSound();
              setCompareMode(!compareMode);
            }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
              compareMode
                ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                : "bg-slate-900 text-slate-300 hover:bg-slate-800 border border-slate-800"
            }`}
          >
            <Split className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Before/After Slider</span>
            <span className="sm:hidden">Compare</span>
          </button>

          {/* Add to Photo Strip */}
          <button
            id="add-to-photo-strip-btn"
            onClick={() => {
              playClickSound();
              onAddToStrip(item);
              setAddedToStrip(true);
              setTimeout(() => setAddedToStrip(false), 2500);
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-all hover:scale-105"
          >
            <Film className="w-3.5 h-3.5 text-indigo-400" />
            <span>{addedToStrip ? "Added to Strip! ★" : "Add to Strip"}</span>
          </button>
        </div>
      </div>

      {/* Main Image Stage */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left/Center: Photo Canvas & Comparison */}
        <div className="lg:col-span-7 flex flex-col items-center space-y-4">
          <div
            ref={containerRef}
            onMouseMove={compareMode ? handleSliderMove : undefined}
            onTouchMove={compareMode ? handleSliderMove : undefined}
            id="result-photo-stage"
            className="relative w-full max-w-lg aspect-square rounded-3xl overflow-hidden bg-slate-950 border-2 border-amber-500/30 shadow-2xl shadow-amber-500/10 select-none"
          >
            {compareMode ? (
              /* Before/After Split View */
              <div className="relative w-full h-full cursor-ew-resize">
                {/* Background: Original Photo */}
                <img
                  src={item.originalImage}
                  alt="Original Face"
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />

                {/* Foreground Clipped: Transformed Historical Image */}
                <div
                  style={{ width: `${sliderPos}%` }}
                  className="absolute inset-y-0 left-0 overflow-hidden border-r-2 border-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.5)]"
                >
                  <div className="w-full max-w-lg aspect-square h-full">
                    <img
                      src={item.transformedImage}
                      alt="Historical Face"
                      referrerPolicy="no-referrer"
                      className={`w-full h-full object-cover max-w-none ${activeFilterObj.class}`}
                      style={{ width: containerRef.current?.clientWidth || "100%" }}
                    />
                  </div>
                </div>

                {/* Slider Handle Pill */}
                <div
                  style={{ left: `${sliderPos}%` }}
                  className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-amber-500 text-slate-950 flex items-center justify-center shadow-xl pointer-events-none"
                >
                  <Split className="w-4 h-4" />
                </div>

                {/* Labels */}
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 text-amber-300 text-[10px] font-mono font-bold backdrop-blur-sm border border-amber-500/30">
                  {item.eraName.toUpperCase()}
                </div>
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-slate-950/80 text-slate-300 text-[10px] font-mono font-bold backdrop-blur-sm border border-slate-700">
                  ORIGINAL
                </div>
              </div>
            ) : (
              /* Single Transformed View */
              <div className="relative w-full h-full">
                <img
                  src={item.transformedImage}
                  alt={`${item.eraName} Portrait`}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover transition-all duration-300 ${activeFilterObj.class}`}
                />

                {/* Era Watermark Badge */}
                <div className="absolute bottom-4 left-4 right-4 p-3 rounded-2xl bg-slate-950/80 backdrop-blur-md border border-slate-800 flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-serif font-bold text-slate-100">
                      {item.eraName}
                    </h4>
                    <p className="text-[11px] text-amber-400 font-mono">
                      Role: {item.role} • {item.yearRange}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/40">
                    VERIFIED CHRONOS
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Vintage Filter Strip */}
          <div className="w-full max-w-lg bg-slate-900/90 p-2.5 rounded-2xl border border-slate-800 flex items-center justify-between gap-1.5 overflow-x-auto scrollbar-none">
            <span className="text-[10px] font-mono uppercase text-slate-400 pl-2 pr-1 shrink-0">
              Filters:
            </span>
            {PHOTO_FILTERS.map((f) => (
              <button
                key={f.id}
                id={`filter-${f.id}-btn`}
                onClick={() => {
                  playClickSound();
                  setActiveFilter(f.id);
                }}
                className={`px-3 py-1 rounded-xl text-xs font-medium whitespace-nowrap transition-all ${
                  activeFilter === f.id
                    ? "bg-amber-500 text-slate-950 font-bold"
                    : "text-slate-300 hover:bg-slate-800"
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        {/* Right Column: Controls, AI Refinement & Historical Context */}
        <div className="lg:col-span-5 space-y-4">
          {/* Era Passport Card */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <span className="px-3 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-bold border border-amber-500/30">
                {item.yearRange} • {item.location}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                {new Date(item.timestamp).toLocaleDateString()}
              </span>
            </div>

            <div>
              <h3 className="font-serif font-black text-xl text-slate-100">
                {item.eraName}
              </h3>
              <p className="text-sm font-semibold text-amber-400 mt-0.5">
                Persona: {item.role}
              </p>
            </div>

            {/* Historical Fact box */}
            <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 text-xs text-slate-300 space-y-1">
              <div className="flex items-center gap-1.5 text-amber-400 font-mono font-bold text-[11px]">
                <BookOpen className="w-3.5 h-3.5" />
                HISTORICAL CONTEXT ARCHIVE
              </div>
              <p className="leading-relaxed text-slate-300">
                {item.historicalFact}
              </p>
            </div>

            {/* Primary Action Buttons */}
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                id="download-single-portrait-btn"
                onClick={handleDownloadPortrait}
                className="py-2.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all hover:scale-[1.02]"
              >
                <Download className="w-4 h-4" />
                <span>Save Portrait</span>
              </button>

              <button
                id="download-comparison-card-btn"
                onClick={handleDownloadComparison}
                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs flex items-center justify-center gap-2 transition-all border border-slate-700 hover:scale-[1.02]"
              >
                <Split className="w-4 h-4 text-amber-400" />
                <span>Save Comparison</span>
              </button>
            </div>

            <button
              id="copy-travel-log-btn"
              onClick={handleCopySummary}
              className="w-full py-2 rounded-xl bg-slate-950 hover:bg-slate-800/80 text-slate-300 text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-800 transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Passport Log Copied!</span>
                </>
              ) : (
                <>
                  <Share2 className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Share Travel Log</span>
                </>
              )}
            </button>
          </div>

          {/* AI Image Modification Box (Gemini 3.1 Flash Image Preview) */}
          <div className="p-5 rounded-3xl bg-slate-900/90 border border-indigo-500/30 shadow-xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/20 flex items-center justify-center text-indigo-400">
                  <Wand2 className="w-4 h-4" />
                </div>
                <h4 className="font-serif font-bold text-sm text-slate-100">
                  Edit Portrait with Gemini
                </h4>
              </div>
              <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                AI Image-to-Image
              </span>
            </div>

            <p className="text-xs text-slate-400">
              Type custom adjustments to accessories, background, or lighting while preserving your face.
            </p>

            <form onSubmit={handleApplyEdit} className="space-y-2.5">
              <input
                type="text"
                id="edit-time-travel-input"
                value={editPrompt}
                onChange={(e) => setEditPrompt(e.target.value)}
                placeholder="e.g. Add a crown of laurels, add fireworks in background, add a gold necklace..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs placeholder-slate-500 focus:outline-none focus:border-indigo-400"
              />

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  id="submit-ai-edit-btn"
                  disabled={editLoading || !editPrompt.trim()}
                  className="flex-1 py-2 px-4 rounded-xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-400 hover:to-purple-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-500/20 disabled:opacity-50 cursor-pointer"
                >
                  {editLoading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Modifying Portrait...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Apply AI Modification</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
