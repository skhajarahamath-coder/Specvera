import React, { useState } from 'react';
import { 
  FileText, 
  Globe, 
  Sparkles, 
  RotateCcw, 
  Play, 
  Layers, 
  ChevronDown, 
  Info,
  CheckCircle2
} from 'lucide-react';
import { SAMPLE_PRESETS } from '../data/samples';
import { SamplePreset } from '../types';

interface InputPanelProps {
  source1: string;
  setSource1: (val: string) => void;
  source2: string;
  setSource2: (val: string) => void;
  onProcessProduct: () => void;
  isLoading: boolean;
  onLoadSample: (preset: SamplePreset) => void;
  onClear: () => void;
}

export const InputPanel: React.FC<InputPanelProps> = ({
  source1,
  setSource1,
  source2,
  setSource2,
  onProcessProduct,
  isLoading,
  onLoadSample,
  onClear,
}) => {
  const [showPresetsMenu, setShowPresetsMenu] = useState(false);
  const [selectedPresetId, setSelectedPresetId] = useState<string>('molex-connector');

  const handleSelectPreset = (preset: SamplePreset) => {
    setSelectedPresetId(preset.id);
    onLoadSample(preset);
    setShowPresetsMenu(false);
  };

  const isFormEmpty = !source1.trim() && !source2.trim();

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Header bar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Layers className="w-4 h-4 text-blue-600" />
            Supplier Spec Ingestion
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Cross-examine primary manufacturer sheet against distributor listings
          </p>
        </div>

        {/* Sample Data Quick Loader */}
        <div className="relative">
          <div className="flex items-center rounded-md shadow-xs">
            <button
              type="button"
              onClick={() => {
                const molexPreset = SAMPLE_PRESETS[0];
                handleSelectPreset(molexPreset);
              }}
              className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-l-md text-xs font-semibold flex items-center gap-1.5 transition-colors"
              title="Load Molex Connector conflict demo sample"
            >
              <Sparkles className="w-3.5 h-3.5 text-blue-600" />
              <span>Load Sample Data</span>
            </button>
            <button
              type="button"
              onClick={() => setShowPresetsMenu(!showPresetsMenu)}
              className="px-1.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border-t border-r border-b border-blue-200 rounded-r-md text-xs transition-colors"
              title="More electrical component presets"
            >
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Presets Dropdown */}
          {showPresetsMenu && (
            <div className="absolute right-0 mt-1 w-80 bg-white border border-slate-200 rounded-lg shadow-xl z-20 py-1.5">
              <div className="px-3 py-1 text-[11px] font-bold text-slate-400 uppercase tracking-wider border-b border-slate-100 mb-1">
                Select Industrial Sample Preset
              </div>
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset)}
                  className={`w-full text-left px-3 py-2 hover:bg-slate-50 transition-colors flex flex-col gap-0.5 ${
                    selectedPresetId === preset.id ? 'bg-blue-50/50' : ''
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{preset.name}</span>
                    <span className="text-[10px] px-1.5 py-0.2 rounded bg-slate-100 text-slate-600 font-medium">
                      {preset.tag}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500 leading-tight">
                    {preset.description}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Form Content */}
      <form 
        onSubmit={(e) => {
          e.preventDefault();
          onProcessProduct();
        }}
        className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4"
      >
        <div className="space-y-4">
          {/* Source 1 Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="source1" className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                Source 1: Spec Sheet <span className="text-red-500 font-normal">*Required</span>
              </label>
              <span className="text-[11px] text-slate-400">Raw manufacturer spec text</span>
            </div>
            <textarea
              id="source1"
              rows={4}
              value={source1}
              onChange={(e) => setSource1(e.target.value)}
              placeholder="Paste raw manufacturer spec sheet text (e.g., Product: Molex 43025-0600 Connector. Pitch: 3.0mm. Current Rating: 2.5A. Temperature Range: -40C to 105C...)"
              className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-slate-900 leading-relaxed placeholder:text-slate-400 placeholder:font-sans transition-all"
            />
          </div>

          {/* Source 2 Input */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="source2" className="text-xs font-bold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                <Globe className="w-3.5 h-3.5 text-indigo-600" />
                Source 2: Distributor Listing <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <span className="text-[11px] text-slate-400">Secondary / partner vendor site</span>
            </div>
            <textarea
              id="source2"
              rows={4}
              value={source2}
              onChange={(e) => setSource2(e.target.value)}
              placeholder="Paste distributor listing, partner catalog entry, or web snippet to detect discrepancies and fill missing parameters..."
              className="w-full text-xs font-mono p-3 bg-slate-50 border border-slate-300 rounded-lg focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-900 leading-relaxed placeholder:text-slate-400 placeholder:font-sans transition-all"
            />
          </div>

          {/* Intelligence Workflow Hints */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-600 space-y-1.5">
            <div className="font-semibold text-slate-800 flex items-center gap-1">
              <Info className="w-3.5 h-3.5 text-blue-600" />
              Intelligence Capabilities:
            </div>
            <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-600">
              <li><strong className="text-slate-700">Conflict Detection:</strong> Flags divergent ratings (e.g. 2.5A vs 3.0A).</li>
              <li><strong className="text-slate-700">Domain Inference:</strong> Fills standard industry ratings (e.g. UL94V-0).</li>
              <li><strong className="text-slate-700">10-Field Schema:</strong> Normalizes Pitch, Voltage, IP Rating & Material.</li>
            </ul>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onClear}
            disabled={isFormEmpty || isLoading}
            className="px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg border border-transparent hover:border-slate-200 transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Clear Form
          </button>

          <button
            type="submit"
            disabled={!source1.trim() || isLoading}
            className="flex-1 max-w-[240px] px-4 py-2.5 bg-blue-600 hover:bg-blue-700 active:bg-blue-800 text-white rounded-lg text-xs sm:text-sm font-bold shadow-sm hover:shadow transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Processing AI Engine...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                Process Product
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
