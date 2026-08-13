import React, { useState } from "react";
import { Sparkles, Compass, X, Loader2, ArrowRight, BookOpen } from "lucide-react";
import { EraPreset } from "../types";
import { playClickSound } from "../utils/audio";

interface CustomEraModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectCustomEra: (customEra: EraPreset) => void;
}

export const CustomEraModal: React.FC<CustomEraModalProps> = ({
  isOpen,
  onClose,
  onSelectCustomEra,
}) => {
  const [inputQuery, setInputQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputQuery.trim()) return;

    setLoading(true);
    setError(null);
    playClickSound();

    try {
      const resp = await fetch("/api/custom-era-details", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userCustomInput: inputQuery.trim() }),
      });

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || "Failed to generate custom era");
      }

      const details = data.details;
      const customPreset: EraPreset = {
        id: `custom-${Date.now()}`,
        name: details.eraName || inputQuery,
        yearRange: details.period || "Custom Era",
        location: details.location || "Historic Landmark",
        category: "Custom",
        tagline: `Temporal Jump to ${details.period || inputQuery}`,
        description: details.scenePrompt || inputQuery,
        defaultRole: details.suggestedRole || "Time Traveler",
        availableRoles: [details.suggestedRole || "Time Traveler", "Curious Chrononaut", "Era Resident"],
        defaultPrompt: `${details.scenePrompt}. Wearing ${details.costumeDetails}. Authentic historical lighting and high photographic fidelity.`,
        costumeDetails: details.costumeDetails || "Period accurate garments",
        historicalFact: details.historicalFact || "Every moment in history holds countless untold human stories.",
        colorTheme: {
          accent: "from-amber-500 to-indigo-600",
          badgeBg: "bg-amber-950/60 text-amber-300 border-amber-500/30",
          border: "hover:border-amber-400",
        },
      };

      onSelectCustomEra(customPreset);
      onClose();
    } catch (err: any) {
      setError(err.message || "Failed to generate historical details. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const SUGGESTIONS = [
    "Woodstock 1969 backstage music festival",
    "1912 on the Grand Staircase of the Titanic",
    "Ancient Library of Alexandria in 250 BCE",
    "Cretaceous Jungle expedition with dinosaurs",
    "1970s Disco dancer at Studio 54 New York",
    "Parisian Salon during the French Enlightenment 1789",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div
        id="custom-era-modal"
        className="relative w-full max-w-lg bg-slate-900 border-2 border-amber-500/40 rounded-3xl shadow-2xl shadow-amber-500/20 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-slate-100 text-base">
                Custom Temporal Destination
              </h3>
              <p className="text-xs text-slate-400">
                Type any year, historic event, or fantasy epoch
              </p>
            </div>
          </div>
          <button
            id="close-custom-era-btn"
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="p-1 rounded-full text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleGenerate} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-2">
              Where & When would you like to travel?
            </label>
            <textarea
              id="custom-destination-input"
              value={inputQuery}
              onChange={(e) => setInputQuery(e.target.value)}
              placeholder="e.g. 1912 on the Grand Staircase of the Titanic in an Edwardian evening gown..."
              rows={3}
              className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-700 text-slate-100 placeholder-slate-500 text-sm focus:outline-none focus:border-amber-400 transition-colors resize-none"
            />
          </div>

          {/* Quick Suggestions */}
          <div>
            <span className="text-[11px] font-mono text-slate-400 block mb-2">
              Or pick an inspired temporal coordinate:
            </span>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTIONS.map((s, idx) => (
                <button
                  key={idx}
                  type="button"
                  id={`suggestion-pill-${idx}`}
                  onClick={() => {
                    playClickSound();
                    setInputQuery(s);
                  }}
                  className="px-2.5 py-1 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-amber-300 border border-slate-700/60 text-[11px] transition-colors text-left"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs">
              {error}
            </div>
          )}

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              id="cancel-custom-era-btn"
              onClick={() => {
                playClickSound();
                onClose();
              }}
              className="px-4 py-2 rounded-xl text-slate-400 hover:text-white text-xs font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="generate-custom-portal-btn"
              disabled={loading || !inputQuery.trim()}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 disabled:opacity-50 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Synthesizing Coordinate...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Calibrate Warp Portal</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
