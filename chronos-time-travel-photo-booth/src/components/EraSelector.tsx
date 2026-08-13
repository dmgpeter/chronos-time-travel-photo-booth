import React, { useState, useMemo } from "react";
import {
  Sparkles,
  Search,
  Sliders,
  Compass,
  Crown,
  Check,
  Palette,
  Layers,
  ChevronRight,
  Info,
} from "lucide-react";
import { EraPreset } from "../types";
import { HISTORICAL_ERAS, STYLE_PRESETS } from "../data/eras";
import { playClickSound } from "../utils/audio";

interface EraSelectorProps {
  selectedEra: EraPreset;
  onSelectEra: (era: EraPreset) => void;
  selectedRole: string;
  onSelectRole: (role: string) => void;
  selectedStyle: string;
  onSelectStyle: (style: string) => void;
  customNotes: string;
  onChangeCustomNotes: (notes: string) => void;
  onOpenCustomModal: () => void;
}

const CATEGORIES = [
  "All",
  "Ancient",
  "Medieval",
  "Renaissance",
  "Industrial & 20th Century",
  "Sci-Fi & Future",
];

export const EraSelector: React.FC<EraSelectorProps> = ({
  selectedEra,
  onSelectEra,
  selectedRole,
  onSelectRole,
  selectedStyle,
  onSelectStyle,
  customNotes,
  onChangeCustomNotes,
  onOpenCustomModal,
}) => {
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showAdvancedTune, setShowAdvancedTune] = useState<boolean>(false);

  const filteredEras = useMemo(() => {
    return HISTORICAL_ERAS.filter((era) => {
      const matchesCategory =
        activeCategory === "All" || era.category === activeCategory;
      const matchesSearch =
        era.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        era.yearRange.toLowerCase().includes(searchQuery.toLowerCase()) ||
        era.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        era.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  return (
    <div className="w-full space-y-6">
      {/* Category Tabs & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              id={`cat-tab-${cat.toLowerCase().replace(/\s+/g, "-")}`}
              onClick={() => {
                playClickSound();
                setActiveCategory(cat);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat
                  ? "bg-amber-500 text-slate-950 shadow-md shadow-amber-500/20"
                  : "bg-slate-900/80 hover:bg-slate-800 text-slate-400 hover:text-slate-200 border border-slate-800"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search & Custom Warp */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:w-48">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              id="era-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search eras..."
              className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-200 placeholder-slate-500 text-xs focus:outline-none focus:border-amber-400"
            />
          </div>

          <button
            id="open-custom-era-btn"
            onClick={() => {
              playClickSound();
              onOpenCustomModal();
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 text-xs font-semibold transition-all hover:scale-105 shrink-0"
            title="Type any time period or location in human history"
          >
            <Compass className="w-3.5 h-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Custom Era...</span>
            <span className="sm:hidden">Custom</span>
          </button>
        </div>
      </div>

      {/* Grid of Historical Eras */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 max-h-[380px] overflow-y-auto pr-1">
        {filteredEras.map((era) => {
          const isSelected = selectedEra.id === era.id;
          return (
            <div
              key={era.id}
              id={`era-card-${era.id}`}
              onClick={() => {
                playClickSound();
                onSelectEra(era);
                onSelectRole(era.defaultRole);
              }}
              className={`group relative p-4 rounded-2xl cursor-pointer transition-all duration-200 border text-left flex flex-col justify-between ${
                isSelected
                  ? "bg-slate-900/90 border-amber-400 shadow-xl shadow-amber-500/10 ring-1 ring-amber-400/50"
                  : "bg-slate-950/70 border-slate-800/80 hover:bg-slate-900/80 hover:border-slate-700"
              }`}
            >
              {/* Card Top */}
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold uppercase tracking-wider border ${era.colorTheme.badgeBg}`}
                  >
                    {era.yearRange}
                  </span>
                  <span className="text-[11px] text-slate-400 truncate max-w-[140px]">
                    {era.location}
                  </span>
                </div>

                <h4 className="font-serif font-bold text-base text-slate-100 group-hover:text-amber-300 transition-colors">
                  {era.name}
                </h4>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {era.tagline}
                </p>
              </div>

              {/* Card Bottom Indicator */}
              <div className="mt-4 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-xs">
                <span className="text-slate-400 font-mono text-[11px]">
                  Role: {era.defaultRole}
                </span>
                {isSelected ? (
                  <span className="flex items-center gap-1 text-amber-400 font-bold text-xs">
                    <Check className="w-3.5 h-3.5" />
                    Selected
                  </span>
                ) : (
                  <span className="text-slate-500 group-hover:text-slate-300 flex items-center gap-0.5 text-[11px]">
                    Select <ChevronRight className="w-3 h-3" />
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Era Fine-Tuning Console */}
      <div
        id="era-fine-tuning-console"
        className="p-5 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center text-slate-950 font-black text-lg">
              <Crown className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-serif font-black text-slate-100 text-lg">
                  {selectedEra.name}
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono text-xs font-bold border border-amber-500/30">
                  {selectedEra.yearRange}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                {selectedEra.location} • {selectedEra.description}
              </p>
            </div>
          </div>

          <button
            id="toggle-advanced-tune-btn"
            onClick={() => {
              playClickSound();
              setShowAdvancedTune(!showAdvancedTune);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-colors self-start sm:self-auto"
          >
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span>{showAdvancedTune ? "Hide Options" : "Customize Portrait"}</span>
          </button>
        </div>

        {/* Interactive Persona & Style Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Persona / Role Selector */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1">
              <Crown className="w-3.5 h-3.5 text-amber-400" />
              Choose Historical Role
            </label>
            <select
              id="role-selector-dropdown"
              value={selectedRole}
              onChange={(e) => {
                playClickSound();
                onSelectRole(e.target.value);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
            >
              {selectedEra.availableRoles.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>

          {/* Artistic Style Preset */}
          <div>
            <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1">
              <Palette className="w-3.5 h-3.5 text-indigo-400" />
              Rendering Aesthetic
            </label>
            <select
              id="style-selector-dropdown"
              value={selectedStyle}
              onChange={(e) => {
                playClickSound();
                onSelectStyle(e.target.value);
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs focus:outline-none focus:border-amber-400"
            >
              {STYLE_PRESETS.map((style) => (
                <option key={style} value={style}>
                  {style}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Expandable Advanced Prompt Refinements */}
        {showAdvancedTune && (
          <div className="space-y-3 pt-3 border-t border-slate-800 animate-in fade-in duration-200">
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-300 mb-1.5 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                Custom Accessories, Attire or Scene Additions (Optional)
              </label>
              <input
                type="text"
                id="custom-accessories-input"
                value={customNotes}
                onChange={(e) => onChangeCustomNotes(e.target.value)}
                placeholder="e.g., Wearing gold-rimmed glasses, holding a brass spyglass, holding a velvet book..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-100 text-xs placeholder-slate-500 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/20 text-xs text-amber-200/90 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-semibold text-amber-300 block mb-0.5">
                  Historical Authenticity Fact:
                </span>
                {selectedEra.historicalFact}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
