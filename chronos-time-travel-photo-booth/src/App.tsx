import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Camera,
  Compass,
  Clock,
  ScanFace,
  Loader2,
  Wand2,
  ShieldCheck,
  Film,
  Zap,
  ArrowRight,
  RefreshCw,
  Info,
  CheckCircle,
} from "lucide-react";
import { Header } from "./components/Header";
import { CameraCapture } from "./components/CameraCapture";
import { EraSelector } from "./components/EraSelector";
import { FaceAnalysisModal } from "./components/FaceAnalysisModal";
import { ResultViewer } from "./components/ResultViewer";
import { PhotoStripBuilder } from "./components/PhotoStripBuilder";
import { GalleryDrawer } from "./components/GalleryDrawer";
import { CustomEraModal } from "./components/CustomEraModal";
import { HelpModal } from "./components/HelpModal";
import { HISTORICAL_ERAS, STYLE_PRESETS } from "./data/eras";
import { EraPreset, BiometricAnalysis, TimeTravelItem, AppView } from "./types";
import { playClickSound, playTimeWarpSound, playStampSound } from "./utils/audio";

const STORAGE_KEY = "chronos_time_travel_history";

export default function App() {
  // Navigation
  const [currentView, setCurrentView] = useState<AppView>("booth");

  // User input photo
  const [userPhoto, setUserPhoto] = useState<string | null>(null);

  // Selected Era and configuration
  const [selectedEra, setSelectedEra] = useState<EraPreset>(HISTORICAL_ERAS[0]);
  const [selectedRole, setSelectedRole] = useState<string>(HISTORICAL_ERAS[0].defaultRole);
  const [selectedStyle, setSelectedStyle] = useState<string>(STYLE_PRESETS[0]);
  const [customNotes, setCustomNotes] = useState<string>("");

  // AI Analysis (Gemini 3.1 Pro)
  const [biometricAnalysis, setBiometricAnalysis] = useState<BiometricAnalysis | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [showAnalysisModal, setShowAnalysisModal] = useState<boolean>(false);

  // Time Travel Generation (Gemini 3.1 Flash Image Preview)
  const [isWarping, setIsWarping] = useState<boolean>(false);
  const [warpStatus, setWarpStatus] = useState<string>("Initializing temporal flux...");
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Results & History
  const [currentResult, setCurrentResult] = useState<TimeTravelItem | null>(null);
  const [savedHistory, setSavedHistory] = useState<TimeTravelItem[]>([]);
  const [photoStripItems, setPhotoStripItems] = useState<TimeTravelItem[]>([]);

  // Modals
  const [customModalOpen, setCustomModalOpen] = useState<boolean>(false);
  const [helpModalOpen, setHelpModalOpen] = useState<boolean>(false);

  // Load history on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          setSavedHistory(parsed);
          setPhotoStripItems(parsed.slice(0, 3));
        }
      }
    } catch (e) {
      console.warn("Could not load stored history:", e);
    }
  }, []);

  // Save history on changes
  const updateSavedHistory = (newHistory: TimeTravelItem[]) => {
    setSavedHistory(newHistory);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newHistory));
    } catch (e) {
      console.warn("Could not persist history:", e);
    }
  };

  // Perform Face & Era Analysis using Gemini 3.1 Pro
  const handleAnalyzeFace = async () => {
    if (!userPhoto) return;
    setIsAnalyzing(true);
    playClickSound();

    try {
      const resp = await fetch("/api/analyze-face", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: userPhoto }),
      });

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || "Analysis failed");
      }

      setBiometricAnalysis(data.analysis);
      setShowAnalysisModal(true);
      playStampSound();
    } catch (err: any) {
      alert(`Facial analysis notice: ${err.message}`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Perform Quantum Face Insertion / Time Travel
  const handleInitiateTimeJump = async (overrideEra?: EraPreset, overrideRole?: string) => {
    if (!userPhoto) {
      alert("Please snap a photo or select a sample chrononaut first!");
      return;
    }

    const eraToUse = overrideEra || selectedEra;
    const roleToUse = overrideRole || selectedRole;

    setIsWarping(true);
    setGenerationError(null);
    playTimeWarpSound();

    // Animated status sequence
    const statuses = [
      `Locking coordinates for ${eraToUse.name} (${eraToUse.yearRange})...`,
      "Anchoring facial features and biometric likeness...",
      "Weaving authentic period garments and textures...",
      "Synthesizing historical lighting and atmosphere...",
      "Materializing your quantum portrait...",
    ];

    let statusIdx = 0;
    setWarpStatus(statuses[0]);
    const statusInterval = setInterval(() => {
      statusIdx = (statusIdx + 1) % statuses.length;
      setWarpStatus(statuses[statusIdx]);
    }, 2800);

    try {
      const resp = await fetch("/api/time-travel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: userPhoto,
          eraName: eraToUse.name,
          eraPrompt: eraToUse.defaultPrompt,
          roleTitle: roleToUse,
          customNotes: customNotes.trim(),
          stylePreset: selectedStyle,
          aspectRatio: "1:1",
        }),
      });

      const data = await resp.json();
      if (!resp.ok || !data.success) {
        throw new Error(data.error || "Time travel portrait generation failed");
      }

      const newItem: TimeTravelItem = {
        id: `jump-${Date.now()}`,
        timestamp: Date.now(),
        originalImage: userPhoto,
        transformedImage: data.imageUrl,
        eraId: eraToUse.id,
        eraName: eraToUse.name,
        yearRange: eraToUse.yearRange,
        location: eraToUse.location,
        role: roleToUse,
        prompt: eraToUse.defaultPrompt,
        stylePreset: selectedStyle,
        historicalFact: eraToUse.historicalFact,
      };

      const updatedHistory = [newItem, ...savedHistory];
      updateSavedHistory(updatedHistory);

      // Add to active photo strip automatically if space available
      if (photoStripItems.length < 4) {
        setPhotoStripItems((prev) => [...prev, newItem]);
      }

      setCurrentResult(newItem);
      setCurrentView("result");
    } catch (err: any) {
      console.error("Time travel error:", err);
      setGenerationError(err.message || "Temporal portal disrupted. Please try again.");
    } finally {
      clearInterval(statusInterval);
      setIsWarping(false);
    }
  };

  // Select Era from Biometric Dossier Recommendation
  const handleSelectEraFromDossier = (eraId: string) => {
    const found = HISTORICAL_ERAS.find((e) => e.id === eraId);
    if (found) {
      setSelectedEra(found);
      setSelectedRole(found.defaultRole);
      // Auto-trigger warp with the matched era
      handleInitiateTimeJump(found, found.defaultRole);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500 selection:text-slate-950">
      {/* Global Header */}
      <Header
        currentView={currentView}
        onNavigate={setCurrentView}
        savedCount={savedHistory.length}
        onOpenHelp={() => setHelpModalOpen(true)}
      />

      {/* Main Container View */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-center">
        {/* VIEW 1: TIME TRAVEL PHOTO BOOTH */}
        {currentView === "booth" && (
          <div className="space-y-8 animate-in fade-in duration-300">
            {/* Hero Subtitle / Atmosphere Banner */}
            <div className="text-center max-w-3xl mx-auto space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-mono font-bold mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                QUANTUM TEMPORAL RELAY ACTIVE
              </div>
              <h1 className="font-serif font-black text-3xl sm:text-5xl tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-amber-300 to-orange-400">
                Step Into the Time-Travel Booth
              </h1>
              <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto leading-relaxed">
                Capture your portrait, analyze your facial era affinity with Gemini Pro, and insert your face seamlessly into historic epochs.
              </p>
            </div>

            {/* Split Screen: Left = Camera Capture, Right = Era Selector & Warp Controls */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Camera Studio */}
              <div className="lg:col-span-5 flex flex-col items-center space-y-4">
                <CameraCapture
                  selectedPhoto={userPhoto}
                  onPhotoCaptured={(photo) => setUserPhoto(photo)}
                  onClearPhoto={() => {
                    setUserPhoto(null);
                    setBiometricAnalysis(null);
                  }}
                  isAnalyzing={isAnalyzing}
                />

                {/* AI Facial Era Analysis Trigger (Gemini 3.1 Pro) */}
                {userPhoto && (
                  <div className="w-full max-w-md p-4 rounded-2xl bg-gradient-to-br from-indigo-950/40 via-slate-900 to-purple-950/40 border border-indigo-500/30 shadow-lg space-y-2.5 animate-in fade-in duration-200">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono uppercase tracking-wider text-indigo-300 font-bold flex items-center gap-1.5">
                        <ScanFace className="w-4 h-4 text-indigo-400" />
                        Gemini 3.1 Pro Facial Analysis
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 font-mono">
                        Biometric Match
                      </span>
                    </div>

                    <p className="text-xs text-slate-400 leading-relaxed">
                      Analyze facial structure, expression, and historic compatibility before your jump.
                    </p>

                    <button
                      id="run-face-analysis-btn"
                      disabled={isAnalyzing}
                      onClick={handleAnalyzeFace}
                      className="w-full py-2.5 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-500/25 transition-all hover:scale-[1.02] cursor-pointer disabled:opacity-50"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Analyzing Biometrics with Gemini Pro...</span>
                        </>
                      ) : (
                        <>
                          <ShieldCheck className="w-4 h-4" />
                          <span>
                            {biometricAnalysis ? "Re-open Biometric Clearance Dossier" : "Analyze Historical Era Match"}
                          </span>
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>

              {/* Right Column: Historical Era Selector & Launch Warp Button */}
              <div className="lg:col-span-7 space-y-6">
                <EraSelector
                  selectedEra={selectedEra}
                  onSelectEra={(era) => {
                    setSelectedEra(era);
                    setSelectedRole(era.defaultRole);
                  }}
                  selectedRole={selectedRole}
                  onSelectRole={setSelectedRole}
                  selectedStyle={selectedStyle}
                  onSelectStyle={setSelectedStyle}
                  customNotes={customNotes}
                  onChangeCustomNotes={setCustomNotes}
                  onOpenCustomModal={() => setCustomModalOpen(true)}
                />

                {/* Primary Time Warp Action Banner */}
                <div className="p-5 rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 border-2 border-amber-500/40 shadow-2xl space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-mono uppercase tracking-wider text-amber-400 font-bold block">
                        READY FOR QUANTUM TIME WARP
                      </span>
                      <h3 className="font-serif font-black text-xl text-slate-100">
                        {selectedEra.name} ({selectedEra.yearRange})
                      </h3>
                      <p className="text-xs text-slate-400">
                        Role: <span className="text-amber-300 font-semibold">{selectedRole}</span> • Style: {selectedStyle}
                      </p>
                    </div>

                    <button
                      id="initiate-time-jump-btn"
                      disabled={isWarping || !userPhoto}
                      onClick={() => handleInitiateTimeJump()}
                      className={`px-6 py-3.5 rounded-2xl font-black text-sm tracking-wide flex items-center justify-center gap-2.5 shadow-xl transition-all ${
                        userPhoto
                          ? "bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 shadow-amber-500/30 hover:scale-105 active:scale-95 cursor-pointer"
                          : "bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700"
                      }`}
                    >
                      {isWarping ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Time Warping...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-5 h-5" />
                          <span>{userPhoto ? "Initiate Time Jump" : "Snap Photo to Jump"}</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>

                  {generationError && (
                    <div className="p-3 rounded-xl bg-red-950/40 border border-red-500/30 text-red-300 text-xs">
                      {generationError}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* VIEW 2: TIME TRAVEL PORTRAIT RESULT */}
        {currentView === "result" && currentResult && (
          <ResultViewer
            item={currentResult}
            onBackToBooth={() => setCurrentView("booth")}
            onAddToStrip={(item) => {
              if (!photoStripItems.some((p) => p.id === item.id)) {
                setPhotoStripItems((prev) => [...prev, item]);
              }
            }}
            onTimeTravelAgain={(eraId) => {
              if (eraId) {
                const found = HISTORICAL_ERAS.find((e) => e.id === eraId);
                if (found) {
                  setSelectedEra(found);
                  setSelectedRole(found.defaultRole);
                }
              }
              setCurrentView("booth");
            }}
            onUpdateItem={(updated) => {
              setCurrentResult(updated);
              const updatedHistory = savedHistory.map((h) =>
                h.id === updated.id ? updated : h
              );
              updateSavedHistory(updatedHistory);
            }}
          />
        )}

        {/* VIEW 3: PHOTO STRIP BUILDER */}
        {currentView === "strip-builder" && (
          <PhotoStripBuilder
            items={photoStripItems}
            allHistory={savedHistory}
            onBackToBooth={() => setCurrentView("booth")}
            onRemoveFromStrip={(id) => {
              setPhotoStripItems((prev) => prev.filter((p) => p.id !== id));
            }}
            onAddFromHistory={(item) => {
              if (photoStripItems.length < 4 && !photoStripItems.some((p) => p.id === item.id)) {
                setPhotoStripItems((prev) => [...prev, item]);
              }
            }}
          />
        )}

        {/* VIEW 4: PASSPORT GALLERY LOG */}
        {currentView === "gallery" && (
          <GalleryDrawer
            items={savedHistory}
            onSelectResult={(item) => {
              setCurrentResult(item);
              setCurrentView("result");
            }}
            onDeleteResult={(id) => {
              const updated = savedHistory.filter((h) => h.id !== id);
              updateSavedHistory(updated);
              setPhotoStripItems((prev) => prev.filter((p) => p.id !== id));
            }}
            onClearAll={() => {
              updateSavedHistory([]);
              setPhotoStripItems([]);
            }}
            onAddToStrip={(item) => {
              if (!photoStripItems.some((p) => p.id === item.id)) {
                setPhotoStripItems((prev) => [...prev, item]);
                alert(`Added ${item.eraName} to your Photo Strip!`);
              }
            }}
            onBackToBooth={() => setCurrentView("booth")}
          />
        )}
      </main>

      {/* FULL SCREEN TIME WARP LOADING OVERLAY */}
      {isWarping && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-lg flex flex-col items-center justify-center p-6 text-center animate-in fade-in duration-300">
          <div className="relative mb-6">
            <div className="w-24 h-24 rounded-full border-4 border-dashed border-amber-400 animate-spin" />
            <div className="absolute inset-0 flex items-center justify-center">
              <Clock className="w-10 h-10 text-amber-400 animate-pulse" />
            </div>
          </div>

          <div className="space-y-2 max-w-md">
            <h3 className="font-serif font-black text-2xl sm:text-3xl text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-orange-400">
              Traveling to {selectedEra.name}...
            </h3>
            <p className="text-sm font-mono text-amber-300/90 h-6">
              {warpStatus}
            </p>
            <p className="text-xs text-slate-500 pt-2">
              Gemini 3.1 Flash Image is weaving your exact facial likeness into the {selectedEra.yearRange} spacetime continuum.
            </p>
          </div>
        </div>
      )}

      {/* MODALS */}
      {showAnalysisModal && biometricAnalysis && userPhoto && (
        <FaceAnalysisModal
          analysis={biometricAnalysis}
          userPhoto={userPhoto}
          onClose={() => setShowAnalysisModal(false)}
          onSelectEra={handleSelectEraFromDossier}
          eras={HISTORICAL_ERAS}
        />
      )}

      <CustomEraModal
        isOpen={customModalOpen}
        onClose={() => setCustomModalOpen(false)}
        onSelectCustomEra={(customEra) => {
          setSelectedEra(customEra);
          setSelectedRole(customEra.defaultRole);
        }}
      />

      <HelpModal
        isOpen={helpModalOpen}
        onClose={() => setHelpModalOpen(false)}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950 px-6 py-4 text-center text-xs text-slate-400">
        <p>
          Chronos Time-Travel Photo Booth • Powered by Google Gemini 3.1 Pro & Gemini 3.1 Flash Image
        </p>
      </footer>
    </div>
  );
}
