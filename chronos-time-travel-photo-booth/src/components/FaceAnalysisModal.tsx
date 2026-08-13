import React, { useEffect } from "react";
import {
  ShieldCheck,
  Sparkles,
  Zap,
  AlertTriangle,
  Award,
  CheckCircle,
  X,
  Compass,
  ArrowRight,
} from "lucide-react";
import { BiometricAnalysis, EraPreset } from "../types";
import { playStampSound, playClickSound } from "../utils/audio";

interface FaceAnalysisModalProps {
  analysis: BiometricAnalysis;
  userPhoto: string;
  onClose: () => void;
  onSelectEra: (eraId: string) => void;
  eras: EraPreset[];
}

export const FaceAnalysisModal: React.FC<FaceAnalysisModalProps> = ({
  analysis,
  userPhoto,
  onClose,
  onSelectEra,
  eras,
}) => {
  useEffect(() => {
    // Play stamp sound when clearance dossier opens
    const timer = setTimeout(() => {
      playStampSound();
    }, 400);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md overflow-y-auto">
      <div
        id="biometric-dossier-modal"
        className="relative w-full max-w-2xl bg-slate-900 border-2 border-amber-500/40 rounded-3xl shadow-2xl shadow-amber-500/20 overflow-hidden my-8"
      >
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-amber-600 via-amber-500 to-orange-500 px-6 py-4 flex items-center justify-between text-slate-950">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-6 h-6" />
            <div>
              <h3 className="font-serif font-black tracking-wide text-lg sm:text-xl">
                TEMPORAL BIOMETRIC CLEARANCE
              </h3>
              <p className="text-xs font-mono font-bold tracking-wider opacity-85">
                ANALYZED BY GEMINI 3.1 PRO • CHRONOS LABS
              </p>
            </div>
          </div>
          <button
            id="close-dossier-btn"
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="p-1.5 rounded-full hover:bg-black/10 transition-colors text-slate-950"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          {/* Top Profile Summary */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 bg-slate-950/60 p-4 rounded-2xl border border-slate-800">
            <div className="relative w-24 h-24 rounded-2xl overflow-hidden border-2 border-amber-400 shrink-0">
              <img
                src={userPhoto}
                alt="Analyzed Subject"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-emerald-500/10 pointer-events-none" />
              {/* Stamp overlay */}
              <div className="absolute -bottom-2 -right-2 rotate-[-12deg] bg-emerald-500 text-slate-950 font-black text-[9px] px-2 py-0.5 rounded shadow">
                PASSPORT OK
              </div>
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-mono text-xs font-bold flex items-center gap-1">
                  <Award className="w-3.5 h-3.5" />
                  {analysis.humorousChrononautRank || "Time-Voyager Class I"}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 font-mono text-xs font-semibold">
                  Vibe: {analysis.estimatedEraVibe || "Historical Pioneer"}
                </span>
              </div>
              <p className="text-sm font-semibold text-slate-200 pt-1">
                Expression: <span className="text-amber-300">{analysis.detectedExpression}</span>
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                "{analysis.passportNotes}"
              </p>
            </div>
          </div>

          {/* Biometric Preservation Anchors */}
          {analysis.biometricNotes && analysis.biometricNotes.length > 0 && (
            <div>
              <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Facial Biometrics Preserved for Warp
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {analysis.biometricNotes.map((note, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/60 text-xs text-slate-300"
                  >
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{note}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Era Compatibility Match Cards */}
          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5 flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-indigo-400" />
              Highest Historical Era Matches
            </h4>
            <div className="space-y-2.5">
              {analysis.bestEraMatches?.map((match, idx) => {
                const foundEra = eras.find((e) => e.id === match.eraId);
                return (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-950/70 border border-slate-800 hover:border-amber-500/50 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-sm text-slate-100">
                          {match.eraName}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold">
                          {match.matchPercentage}% Affinity
                        </span>
                      </div>
                      <p className="text-xs text-slate-400">
                        {match.reason}
                      </p>
                      {match.suggestedRole && (
                        <p className="text-[11px] text-amber-400/90 font-mono">
                          ★ Recommended Role: {match.suggestedRole}
                        </p>
                      )}
                    </div>

                    <button
                      id={`warp-to-${match.eraId}-btn`}
                      onClick={() => {
                        playClickSound();
                        onSelectEra(match.eraId);
                        onClose();
                      }}
                      className="shrink-0 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 transition-all hover:scale-105 shadow-md shadow-amber-500/20 cursor-pointer"
                    >
                      <span>Travel Here</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Temporal Anomaly Warning */}
          {analysis.temporalAnomalyWarning && (
            <div className="p-3.5 rounded-2xl bg-orange-950/40 border border-orange-500/30 flex items-start gap-3 text-xs text-orange-200">
              <AlertTriangle className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold block text-orange-300 uppercase tracking-wide text-[10px] font-mono mb-0.5">
                  Temporal Flux Advisory
                </span>
                {analysis.temporalAnomalyWarning}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="bg-slate-950 p-4 border-t border-slate-800 flex items-center justify-between">
          <span className="text-[11px] text-slate-500 font-mono">
            SEC ID: CHRONOS-{Math.floor(100000 + Math.random() * 900000)}
          </span>
          <button
            id="close-clearance-btn"
            onClick={() => {
              playClickSound();
              onClose();
            }}
            className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs transition-colors"
          >
            Done Reviewing
          </button>
        </div>
      </div>
    </div>
  );
};
