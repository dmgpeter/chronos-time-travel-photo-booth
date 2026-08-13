import React from "react";
import {
  Images,
  Download,
  Trash2,
  ExternalLink,
  Film,
  Sparkles,
  ArrowRight,
  Clock,
} from "lucide-react";
import { TimeTravelItem } from "../types";
import { downloadDataUrl } from "../utils/canvasRenderer";
import { playClickSound } from "../utils/audio";

interface GalleryDrawerProps {
  items: TimeTravelItem[];
  onSelectResult: (item: TimeTravelItem) => void;
  onDeleteResult: (id: string) => void;
  onClearAll: () => void;
  onAddToStrip: (item: TimeTravelItem) => void;
  onBackToBooth: () => void;
}

export const GalleryDrawer: React.FC<GalleryDrawerProps> = ({
  items,
  onSelectResult,
  onDeleteResult,
  onClearAll,
  onAddToStrip,
  onBackToBooth,
}) => {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2">
            <Images className="w-5 h-5 text-emerald-400" />
            <h2 className="font-serif font-black text-2xl text-slate-100">
              Temporal Passport Log
            </h2>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Archived timeline coordinates and historical portraits recorded across the continuum ({items.length} jumps logged)
          </p>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <button
              id="clear-all-gallery-btn"
              onClick={() => {
                if (confirm("Clear all archived time travel photos?")) {
                  playClickSound();
                  onClearAll();
                }
              }}
              className="px-3 py-1.5 rounded-xl bg-red-950/40 hover:bg-red-900/50 text-red-300 border border-red-500/30 text-xs font-semibold transition-colors"
            >
              Clear Log
            </button>
          )}

          <button
            id="gallery-new-jump-btn"
            onClick={() => {
              playClickSound();
              onBackToBooth();
            }}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all hover:scale-105"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>New Time Jump</span>
          </button>
        </div>
      </div>

      {/* Grid of Saved Time Jumps */}
      {items.length === 0 ? (
        <div className="py-20 flex flex-col items-center justify-center text-center bg-slate-950/40 rounded-3xl border border-slate-800/80 p-8">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 flex items-center justify-center text-slate-600 mb-3 border border-slate-800">
            <Clock className="w-8 h-8" />
          </div>
          <h4 className="text-base font-semibold text-slate-300 mb-1">
            No Time Jumps Logged Yet
          </h4>
          <p className="text-xs text-slate-500 max-w-sm mb-5">
            Step inside the Chronos booth, snap your portrait, and select any historical era to start your personal timeline.
          </p>
          <button
            id="empty-gallery-start-btn"
            onClick={() => {
              playClickSound();
              onBackToBooth();
            }}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 transition-all hover:scale-105"
          >
            Enter Photo Booth
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item) => (
            <div
              key={item.id}
              id={`gallery-card-${item.id}`}
              className="group relative rounded-3xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-amber-500/50 transition-all duration-300 flex flex-col shadow-xl"
            >
              {/* Photo Area */}
              <div
                onClick={() => {
                  playClickSound();
                  onSelectResult(item);
                }}
                className="relative aspect-square cursor-pointer overflow-hidden bg-slate-950"
              >
                <img
                  src={item.transformedImage}
                  alt={item.eraName}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />

                {/* Top Badge */}
                <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md text-amber-300 text-[10px] font-mono font-bold border border-amber-500/30">
                  {item.yearRange}
                </div>

                {/* Original Thumbnail Inset */}
                <div className="absolute top-3 right-3 w-10 h-10 rounded-xl overflow-hidden border-2 border-white/80 shadow-lg">
                  <img
                    src={item.originalImage}
                    alt="Original"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Card Meta & Actions */}
              <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <h4 className="font-serif font-bold text-base text-slate-100">
                    {item.eraName}
                  </h4>
                  <p className="text-xs text-amber-400/90 font-mono">
                    Role: {item.role}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {item.historicalFact}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      id={`gallery-download-${item.id}-btn`}
                      onClick={() => {
                        playClickSound();
                        downloadDataUrl(
                          item.transformedImage,
                          `chronos-${item.eraName.toLowerCase().replace(/\s+/g, "-")}.png`
                        );
                      }}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
                      title="Download Image"
                    >
                      <Download className="w-3.5 h-3.5" />
                    </button>

                    <button
                      id={`gallery-add-strip-${item.id}-btn`}
                      onClick={() => {
                        playClickSound();
                        onAddToStrip(item);
                      }}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-indigo-300 hover:text-indigo-200 transition-colors"
                      title="Add to Photo Strip"
                    >
                      <Film className="w-3.5 h-3.5" />
                    </button>

                    <button
                      id={`gallery-delete-${item.id}-btn`}
                      onClick={() => {
                        playClickSound();
                        onDeleteResult(item.id);
                      }}
                      className="p-2 rounded-xl hover:bg-red-950/40 text-slate-500 hover:text-red-400 transition-colors"
                      title="Delete from log"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    id={`gallery-view-${item.id}-btn`}
                    onClick={() => {
                      playClickSound();
                      onSelectResult(item);
                    }}
                    className="flex items-center gap-1 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors"
                  >
                    <span>View & Edit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
