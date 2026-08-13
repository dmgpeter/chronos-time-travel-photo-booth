import React, { useState, useRef, useEffect, useCallback } from "react";
import {
  Camera,
  Upload,
  RefreshCw,
  Sparkles,
  Zap,
  Timer,
  CheckCircle2,
  ScanFace,
  FlipHorizontal,
  Image as ImageIcon,
  AlertCircle,
} from "lucide-react";
import { playCountdownBeep, playShutterSound, playClickSound } from "../utils/audio";

interface CameraCaptureProps {
  onPhotoCaptured: (base64Image: string) => void;
  isAnalyzing?: boolean;
  selectedPhoto: string | null;
  onClearPhoto: () => void;
}

// Sample presets for users without a camera or testing
const SAMPLE_PORTRAITS = [
  {
    name: "Alex (Explorer)",
    url: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Marcus (Scholar)",
    url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Elena (Artist)",
    url: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=600&auto=format&fit=crop&q=80",
  },
  {
    name: "Devon (Commander)",
    url: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=600&auto=format&fit=crop&q=80",
  },
];

export const CameraCapture: React.FC<CameraCaptureProps> = ({
  onPhotoCaptured,
  isAnalyzing = false,
  selectedPhoto,
  onClearPhoto,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraActive, setCameraActive] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [countdownDuration, setCountdownDuration] = useState<number>(3);
  const [countdownRemaining, setCountdownRemaining] = useState<number | null>(null);
  const [isFlashing, setIsFlashing] = useState<boolean>(false);
  const [showFaceGuide, setShowFaceGuide] = useState<boolean>(true);
  const [mirrorMode, setMirrorMode] = useState<boolean>(true);

  // Stop camera stream helper
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  // Start camera stream
  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: facingMode,
          width: { ideal: 1080 },
          height: { ideal: 1080 },
        },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setCameraActive(true);
    } catch (err: any) {
      console.warn("Camera access failed:", err);
      setCameraError(
        "Camera access was denied or is unavailable. You can upload any photo or select one of our demo chrononauts below."
      );
      setCameraActive(false);
    }
  }, [facingMode, stopCamera]);

  useEffect(() => {
    if (!selectedPhoto && !cameraError) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [facingMode, selectedPhoto, startCamera, stopCamera]);

  // Capture frame from video
  const snapPhoto = useCallback(() => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement("canvas");
    const minDim = Math.min(video.videoWidth, video.videoHeight) || 720;
    canvas.width = minDim;
    canvas.height = minDim;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Center crop square
    const sx = (video.videoWidth - minDim) / 2;
    const sy = (video.videoHeight - minDim) / 2;

    if (mirrorMode && facingMode === "user") {
      ctx.translate(minDim, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, sx, sy, minDim, minDim, 0, 0, minDim, minDim);
    const base64 = canvas.toDataURL("image/jpeg", 0.92);

    // Flash & SFX
    playShutterSound();
    setIsFlashing(true);
    setTimeout(() => setIsFlashing(false), 200);

    stopCamera();
    onPhotoCaptured(base64);
  }, [mirrorMode, facingMode, onPhotoCaptured, stopCamera]);

  // Handle countdown trigger
  const handleInitiateCapture = () => {
    playClickSound();
    if (countdownDuration === 0) {
      snapPhoto();
      return;
    }

    setCountdownRemaining(countdownDuration);
    playCountdownBeep(false);

    let count = countdownDuration;
    const timer = setInterval(() => {
      count -= 1;
      if (count > 0) {
        setCountdownRemaining(count);
        playCountdownBeep(count === 1);
      } else {
        clearInterval(timer);
        setCountdownRemaining(null);
        snapPhoto();
      }
    }, 1000);
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        playShutterSound();
        stopCamera();
        onPhotoCaptured(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Drag and drop upload
  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith("image/")) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          playShutterSound();
          stopCamera();
          onPhotoCaptured(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Convert sample image URL to base64
  const handleSelectSample = async (url: string) => {
    playClickSound();
    try {
      const resp = await fetch(url);
      const blob = await resp.blob();
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          playShutterSound();
          stopCamera();
          onPhotoCaptured(reader.result);
        }
      };
      reader.readAsDataURL(blob);
    } catch (e) {
      console.error("Failed to load sample:", e);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      {/* Booth Canvas Container */}
      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={handleDrop}
        className="relative w-full max-w-md aspect-square rounded-3xl overflow-hidden bg-slate-900 border-2 border-slate-700/70 shadow-2xl shadow-amber-500/10 flex items-center justify-center group"
      >
        {/* Flash Animation Overlay */}
        {isFlashing && (
          <div className="absolute inset-0 bg-white z-50 animate-out fade-out duration-300" />
        )}

        {/* 1. If Photo is already captured */}
        {selectedPhoto ? (
          <div className="relative w-full h-full">
            <img
              src={selectedPhoto}
              alt="Captured Portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            {/* Overlay badge */}
            <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-950/80 backdrop-blur-md border border-emerald-500/40 text-emerald-400 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4" />
              <span>Portrait Locked</span>
            </div>

            {/* Retake Button */}
            <button
              id="retake-photo-btn"
              onClick={() => {
                playClickSound();
                onClearPhoto();
                startCamera();
              }}
              className="absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-semibold backdrop-blur-md transition-all shadow-lg hover:scale-105"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retake Photo</span>
            </button>
          </div>
        ) : (
          /* 2. Live Camera View */
          <div className="relative w-full h-full flex items-center justify-center bg-slate-950">
            {cameraActive ? (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${
                    mirrorMode && facingMode === "user" ? "scale-x-[-1]" : ""
                  }`}
                />

                {/* Face Alignment Oval Guide */}
                {showFaceGuide && (
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center">
                    <div className="w-48 h-64 sm:w-56 sm:h-72 rounded-[50%] border-2 border-dashed border-amber-400/50 shadow-[0_0_20px_rgba(245,158,11,0.15)] flex items-center justify-center">
                      <div className="w-full h-[1px] bg-amber-400/20" />
                    </div>
                    <span className="mt-3 text-[11px] font-mono tracking-wider text-amber-300/80 bg-slate-950/70 px-2.5 py-1 rounded-full backdrop-blur-sm border border-amber-400/20">
                      ALIGN FACE HERE
                    </span>
                  </div>
                )}

                {/* Countdown Numbers Overlay */}
                {countdownRemaining !== null && (
                  <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-40">
                    <div className="w-28 h-28 rounded-full bg-amber-500/90 text-slate-950 font-black text-6xl flex items-center justify-center shadow-2xl shadow-amber-500/40 animate-ping">
                      {countdownRemaining}
                    </div>
                  </div>
                )}

                {/* Top Camera Controls Overlay */}
                <div className="absolute top-3 inset-x-3 flex items-center justify-between pointer-events-auto">
                  <button
                    id="toggle-face-guide-btn"
                    onClick={() => {
                      playClickSound();
                      setShowFaceGuide(!showFaceGuide);
                    }}
                    className={`p-2 rounded-xl text-xs backdrop-blur-md transition-all ${
                      showFaceGuide
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                        : "bg-slate-900/70 text-slate-400 border border-slate-700/50"
                    }`}
                    title="Toggle Face Alignment Guide"
                  >
                    <ScanFace className="w-4 h-4" />
                  </button>

                  <div className="flex items-center gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-slate-800 backdrop-blur-md">
                    {[0, 3, 5].map((sec) => (
                      <button
                        key={sec}
                        id={`timer-${sec}s-btn`}
                        onClick={() => {
                          playClickSound();
                          setCountdownDuration(sec);
                        }}
                        className={`px-2 py-1 rounded-lg text-xs font-mono font-bold transition-all ${
                          countdownDuration === sec
                            ? "bg-amber-500 text-slate-950"
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {sec === 0 ? "Off" : `${sec}s`}
                      </button>
                    ))}
                  </div>

                  <button
                    id="flip-camera-mirror-btn"
                    onClick={() => {
                      playClickSound();
                      setMirrorMode(!mirrorMode);
                    }}
                    className={`p-2 rounded-xl text-xs backdrop-blur-md transition-all ${
                      mirrorMode
                        ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                        : "bg-slate-900/70 text-slate-400 border border-slate-700/50"
                    }`}
                    title="Mirror Flip"
                  >
                    <FlipHorizontal className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              /* Camera Disabled / Unavailable UI */
              <div className="p-6 text-center flex flex-col items-center">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mb-3">
                  <Camera className="w-8 h-8 text-amber-400" />
                </div>
                <h4 className="text-sm font-semibold text-slate-200 mb-1">
                  Ready for Your Portrait
                </h4>
                <p className="text-xs text-slate-400 max-w-xs mb-4">
                  {cameraError || "Enable your camera or upload a photo to step through the temporal portal."}
                </p>
                <div className="flex gap-2">
                  <button
                    id="enable-camera-btn"
                    onClick={startCamera}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>Try Camera</span>
                  </button>
                  <button
                    id="upload-photo-direct-btn"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors border border-slate-700"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Image</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Primary Capture Action Buttons */}
      {!selectedPhoto && (
        <div className="w-full max-w-md mt-4 flex items-center justify-between gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
            id="file-upload-input"
          />

          <button
            id="browse-file-btn"
            onClick={() => {
              playClickSound();
              fileInputRef.current?.click();
            }}
            className="flex-1 py-3 px-4 rounded-2xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-200 border border-slate-700/80 text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          >
            <Upload className="w-4 h-4 text-amber-400" />
            <span>Upload Photo</span>
          </button>

          {cameraActive && (
            <button
              id="capture-shutter-btn"
              disabled={countdownRemaining !== null}
              onClick={handleInitiateCapture}
              className="flex-[1.5] py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-500 text-slate-950 font-black text-sm tracking-wide flex items-center justify-center gap-2.5 shadow-lg shadow-amber-500/25 transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              <Camera className="w-5 h-5" />
              <span>
                {countdownDuration > 0 ? `Snap in ${countdownDuration}s` : "Snap Photo"}
              </span>
            </button>
          )}
        </div>
      )}

      {/* Demo Portraits Carousel (Great for immediate testing!) */}
      {!selectedPhoto && (
        <div className="w-full max-w-md mt-6 pt-4 border-t border-slate-800/80">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5 text-amber-400" />
              Or Test With Sample Chrononauts
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2">
            {SAMPLE_PORTRAITS.map((sample, idx) => (
              <button
                key={idx}
                id={`sample-chrononaut-${idx}-btn`}
                onClick={() => handleSelectSample(sample.url)}
                className="group relative flex flex-col items-center rounded-xl overflow-hidden bg-slate-900 border border-slate-800 hover:border-amber-500/50 p-1 transition-all hover:scale-105"
              >
                <div className="w-full aspect-square rounded-lg overflow-hidden mb-1">
                  <img
                    src={sample.url}
                    alt={sample.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                  />
                </div>
                <span className="text-[10px] text-slate-300 truncate w-full text-center font-medium">
                  {sample.name.split(" ")[0]}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
