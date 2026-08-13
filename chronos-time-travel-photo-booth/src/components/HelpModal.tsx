import React from "react";
import { Sparkles, Camera, ShieldCheck, Wand2, Film, X, Clock, Compass } from "lucide-react";
import { playClickSound } from "../utils/audio";

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div
        id="help-guide-modal"
        className="relative w-full max-w-xl bg-slate-900 border-2 border-amber-500/40 rounded-3xl shadow-2xl shadow-amber-500/20 overflow-hidden"
      >
        {/* Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif font-bold text-slate-100 text-base">
                How Chronos Photo Booth Works
              </h3>
              <p className="text-xs text-slate-400">
                A guide to your journey through the spacetime continuum
              </p>
            </div>
          </div>
          <button
            id="close-help-guide-btn"
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="p-1 rounded-full text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Steps */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 font-bold font-mono text-sm">
              1
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-200">
                Snap or Upload Your Portrait
              </h4>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Use your webcam with the 3s/5s countdown timer or upload any photo. Align your face within the oval guide for optimal lighting and feature detection.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center shrink-0 font-bold font-mono text-sm">
              2
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-200">
                Analyze Facial Era Match (Gemini 3.1 Pro)
              </h4>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Click "Analyze Era Compatibility" to have Gemini 3.1 Pro analyze your expression, facial anchors, and issue a humorous Temporal Clearance Dossier with era affinity scores.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 font-bold font-mono text-sm">
              3
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-200">
                Quantum Face Insertion (Gemini 3.1 Flash Image)
              </h4>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Select an era (Ancient Egypt, Renaissance Florence, 1920s Speakeasy, Apollo 1969, etc.) or type any custom year. Chronos seamlessly places your recognizable face into historical garments, lighting, and iconic environments.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 text-purple-400 flex items-center justify-center shrink-0 font-bold font-mono text-sm">
              4
            </div>
            <div>
              <h4 className="font-bold text-sm text-slate-200">
                AI Modification & Multi-Shot Photo Strip
              </h4>
              <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                Use natural language prompts to tweak accessories or backgrounds, compare with the Before/After slider, and assemble vertical vintage photo booth strips ready for high-resolution download!
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex justify-end">
          <button
            id="help-understood-btn"
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors"
          >
            Ready to Travel!
          </button>
        </div>
      </div>
    </div>
  );
};
