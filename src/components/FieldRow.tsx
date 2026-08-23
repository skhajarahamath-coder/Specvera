import React, { useState } from 'react';
import { 
  CheckCircle2, 
  AlertTriangle, 
  HelpCircle, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Edit3, 
  Check, 
  X, 
  FileText, 
  Globe, 
  UserCheck, 
  ArrowRight,
  Plus
} from 'lucide-react';
import { ProductField } from '../types';

interface FieldRowProps {
  field: ProductField;
  onUpdateField: (updatedField: ProductField) => void;
}

export const FieldRow: React.FC<FieldRowProps> = ({ field, onUpdateField }) => {
  const [isWhyExpanded, setIsWhyExpanded] = useState(false);
  const [isEditingManually, setIsEditingManually] = useState(false);
  const [manualInputValue, setManualInputValue] = useState(field.value);

  // Confidence styling
  const getConfidenceBadge = (confidence: string) => {
    switch (confidence?.toLowerCase()) {
      case 'high':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
            High Conf.
          </span>
        );
      case 'medium':
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200">
            Med Conf.
          </span>
        );
      case 'low':
      default:
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-rose-50 text-rose-700 border border-rose-200">
            Low Conf.
          </span>
        );
    }
  };

  // Status badge styling
  const getStatusBadge = () => {
    switch (field.status) {
      case 'conflict':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-800 border border-red-300 animate-pulse">
            <AlertTriangle className="w-3 h-3 text-red-600" />
            Conflict
          </span>
        );
      case 'inferred':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Sparkles className="w-3 h-3 text-indigo-500" />
            AI Inferred
          </span>
        );
      case 'missing':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-slate-100 text-slate-600 border border-slate-300">
            <HelpCircle className="w-3 h-3 text-slate-400" />
            Missing
          </span>
        );
      case 'verified':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <UserCheck className="w-3 h-3 text-emerald-600" />
            Human-verified
          </span>
        );
      case 'extracted':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
            <CheckCircle2 className="w-3 h-3 text-blue-500" />
            Extracted
          </span>
        );
    }
  };

  // Handler for approving Source 1
  const handleApproveSource1 = () => {
    const s1Val = field.source1_value || field.value;
    onUpdateField({
      ...field,
      value: s1Val,
      status: 'verified',
      confidence: 'High',
      resolvedBy: 'source1',
      originalStatus: field.originalStatus || field.status,
      reasoning: `Human resolved conflict: approved Source 1 specification (${s1Val}). Original reasoning: ${field.reasoning}`,
    });
  };

  // Handler for approving Source 2
  const handleApproveSource2 = () => {
    const s2Val = field.source2_value || field.value;
    onUpdateField({
      ...field,
      value: s2Val,
      status: 'verified',
      confidence: 'High',
      resolvedBy: 'source2',
      originalStatus: field.originalStatus || field.status,
      reasoning: `Human resolved conflict: approved Source 2 distributor listing (${s2Val}). Original reasoning: ${field.reasoning}`,
    });
  };

  // Handler for approving inferred value
  const handleApproveInferred = () => {
    onUpdateField({
      ...field,
      status: 'verified',
      confidence: 'High',
      resolvedBy: 'approved_inferred',
      originalStatus: field.originalStatus || field.status,
      reasoning: `Human verified and approved AI inferred value (${field.value}). Original reasoning: ${field.reasoning}`,
    });
  };

  // Handler for saving manual edit
  const handleSaveManualEdit = () => {
    if (!manualInputValue.trim()) return;
    onUpdateField({
      ...field,
      value: manualInputValue.trim(),
      status: 'verified',
      confidence: 'High',
      resolvedBy: 'manual',
      originalStatus: field.originalStatus || field.status,
      reasoning: `Human manually edited value to "${manualInputValue.trim()}". Original reasoning: ${field.reasoning}`,
    });
    setIsEditingManually(false);
  };

  const isConflict = field.status === 'conflict';
  const isInferred = field.status === 'inferred';
  const isMissing = field.status === 'missing';
  const isVerified = field.status === 'verified';

  return (
    <div 
      className={`border rounded-lg transition-all duration-150 ${
        isConflict 
          ? 'border-l-4 border-l-red-600 border-red-200 bg-red-50/40 shadow-xs' 
          : isInferred 
            ? 'border-l-4 border-l-indigo-500 border-indigo-200 bg-indigo-50/25'
            : isMissing
              ? 'border-l-4 border-l-amber-400 border-slate-200 bg-amber-50/15'
              : isVerified
                ? 'border-l-4 border-l-emerald-500 border-emerald-200 bg-emerald-50/20'
                : 'border-slate-200 bg-white hover:border-slate-300'
      }`}
    >
      <div className="p-3.5 sm:p-4">
        {/* Main Row Content */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          {/* Left: Field Name & Badges */}
          <div className="flex items-center flex-wrap gap-2 sm:w-1/3 min-w-[180px]">
            <span className="font-semibold text-sm text-slate-900 tracking-tight">
              {field.field}
            </span>
            <div className="flex items-center gap-1.5">
              {getStatusBadge()}
              {getConfidenceBadge(field.confidence)}
            </div>
          </div>

          {/* Center: Current Value (or Inline Edit Form) */}
          <div className="sm:w-5/12 flex-1">
            {isEditingManually ? (
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={manualInputValue}
                  onChange={(e) => setManualInputValue(e.target.value)}
                  placeholder={`Enter correct ${field.field}...`}
                  className="w-full text-sm px-2.5 py-1.5 bg-white border border-blue-400 rounded-md shadow-inner focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900 font-medium"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveManualEdit();
                    if (e.key === 'Escape') {
                      setManualInputValue(field.value);
                      setIsEditingManually(false);
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleSaveManualEdit}
                  className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-semibold flex items-center gap-1 transition-colors"
                  title="Save value"
                >
                  <Check className="w-3.5 h-3.5" />
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setManualInputValue(field.value);
                    setIsEditingManually(false);
                  }}
                  className="px-2 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-md text-xs font-medium transition-colors"
                  title="Cancel"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`text-sm font-semibold tracking-tight ${
                  isMissing 
                    ? 'text-slate-400 italic' 
                    : isConflict 
                      ? 'text-red-900 bg-red-100/70 px-2 py-0.5 rounded border border-red-200' 
                      : isInferred
                        ? 'text-indigo-950 font-mono bg-indigo-50/80 px-2 py-0.5 rounded border border-indigo-100'
                        : isVerified
                          ? 'text-emerald-950 font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200'
                          : 'text-slate-800 font-mono bg-slate-50 px-2 py-0.5 rounded border border-slate-200'
                }`}>
                  {field.value || 'Not specified'}
                </span>

                {isVerified && field.resolvedBy && (
                  <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-emerald-600" />
                    {field.resolvedBy === 'source1' && 'Approved Src 1'}
                    {field.resolvedBy === 'source2' && 'Approved Src 2'}
                    {field.resolvedBy === 'approved_inferred' && 'Inference Confirmed'}
                    {field.resolvedBy === 'manual' && 'Manual Entry'}
                    {field.resolvedBy === 'added_missing' && 'Manual Added'}
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Right: Quick Action Controls & "Why?" Toggle */}
          <div className="flex items-center gap-2 justify-end sm:w-auto">
            {/* Quick edit pencil button for any non-editing state */}
            {!isEditingManually && (
              <button
                type="button"
                onClick={() => {
                  setManualInputValue(field.value === 'Not specified' ? '' : field.value);
                  setIsEditingManually(true);
                }}
                className="text-xs px-2 py-1 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded border border-transparent hover:border-slate-200 transition-colors flex items-center gap-1"
                title="Edit field value manually"
              >
                <Edit3 className="w-3 h-3" />
                <span className="hidden sm:inline">Edit</span>
              </button>
            )}

            {/* Expandable Why Reasoning Button */}
            <button
              type="button"
              onClick={() => setIsWhyExpanded(!isWhyExpanded)}
              className={`text-xs px-2.5 py-1 rounded-md font-medium flex items-center gap-1 transition-colors ${
                isWhyExpanded 
                  ? 'bg-slate-200 text-slate-900' 
                  : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
              }`}
            >
              <span>Why?</span>
              {isWhyExpanded ? (
                <ChevronUp className="w-3 h-3 text-slate-600" />
              ) : (
                <ChevronDown className="w-3 h-3 text-slate-600" />
              )}
            </button>
          </div>
        </div>

        {/* Conflict Resolution Block */}
        {isConflict && !isEditingManually && (
          <div className="mt-3 pt-3 border-t border-red-200 bg-white/80 rounded-md p-3">
            <div className="flex items-center gap-1.5 text-xs font-bold text-red-800 uppercase tracking-wider mb-2">
              <AlertTriangle className="w-3.5 h-3.5 text-red-600" />
              Discrepancy Detected — Human Review Required:
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 mb-3">
              {/* Source 1 Box */}
              <div className="p-2.5 bg-red-50/50 border border-red-200 rounded-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1 uppercase">
                      <FileText className="w-3 h-3 text-slate-500" />
                      Source 1 (Spec Sheet)
                    </span>
                  </div>
                  <div className="text-sm font-bold font-mono text-slate-900 bg-white px-2 py-1 rounded border border-slate-200">
                    {field.source1_value || '(None / Not stated in Source 1)'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleApproveSource1}
                  className="mt-2 w-full py-1.5 px-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center justify-center gap-1 transition-colors shadow-xs"
                >
                  <Check className="w-3 h-3 text-emerald-400" />
                  Approve Source 1
                </button>
              </div>

              {/* Source 2 Box */}
              <div className="p-2.5 bg-red-50/50 border border-red-200 rounded-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-slate-600 flex items-center gap-1 uppercase">
                      <Globe className="w-3 h-3 text-slate-500" />
                      Source 2 (Distributor)
                    </span>
                  </div>
                  <div className="text-sm font-bold font-mono text-slate-900 bg-white px-2 py-1 rounded border border-slate-200">
                    {field.source2_value || '(None / Not stated in Source 2)'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleApproveSource2}
                  className="mt-2 w-full py-1.5 px-2 bg-slate-900 hover:bg-slate-800 text-white rounded text-xs font-semibold flex items-center justify-center gap-1 transition-colors shadow-xs"
                >
                  <Check className="w-3 h-3 text-emerald-400" />
                  Approve Source 2
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs text-slate-600">
              <span>Need custom resolution?</span>
              <button
                type="button"
                onClick={() => {
                  setManualInputValue(field.value);
                  setIsEditingManually(true);
                }}
                className="text-blue-700 hover:text-blue-900 font-semibold underline flex items-center gap-1"
              >
                <Edit3 className="w-3 h-3" />
                Edit manually
              </button>
            </div>
          </div>
        )}

        {/* Inferred Actions Block */}
        {isInferred && !isEditingManually && (
          <div className="mt-2.5 pt-2.5 border-t border-indigo-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
            <div className="text-indigo-900 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
              <span>AI deduced standard industrial value from component context.</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleApproveInferred}
                className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <Check className="w-3 h-3" />
                Approve
              </button>
              <button
                type="button"
                onClick={() => {
                  setManualInputValue(field.value);
                  setIsEditingManually(true);
                }}
                className="px-2.5 py-1 bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 rounded text-xs font-medium flex items-center gap-1 transition-colors"
              >
                <Edit3 className="w-3 h-3 text-slate-500" />
                Reject & Edit
              </button>
            </div>
          </div>
        )}

        {/* Missing Action Block */}
        {isMissing && !isEditingManually && (
          <div className="mt-2 pt-2 border-t border-slate-200 flex items-center justify-between text-xs">
            <span className="text-slate-500 italic">Specification absent from supplier sources.</span>
            <button
              type="button"
              onClick={() => {
                setManualInputValue('');
                setIsEditingManually(true);
              }}
              className="px-2.5 py-1 bg-slate-100 hover:bg-blue-50 text-blue-700 border border-slate-300 hover:border-blue-300 rounded text-xs font-medium flex items-center gap-1 transition-colors"
            >
              <Plus className="w-3 h-3" />
              Add Value (+10 Trust)
            </button>
          </div>
        )}

        {/* Expandable "Why?" Reasoning Block */}
        {isWhyExpanded && (
          <div className="mt-3 pt-3 border-t border-slate-200/80 text-xs">
            <div className="p-3 bg-slate-900 text-slate-100 rounded-md font-sans leading-relaxed space-y-1.5 shadow-inner">
              <div className="flex items-center justify-between text-[11px] font-semibold text-blue-300 uppercase tracking-wider">
                <span className="flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5 text-blue-400" />
                  Provenance & AI Extraction Reasoning
                </span>
                <span className="text-slate-400">Confidence: {field.confidence}</span>
              </div>
              <p className="text-slate-200 font-normal">
                {field.reasoning || 'No specific reasoning provided by model.'}
              </p>
              
              {(field.source1_value || field.source2_value) && (
                <div className="pt-1.5 mt-1.5 border-t border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-slate-300">
                  <div>
                    <span className="text-slate-400 font-medium">Source 1 Value: </span>
                    <span className="text-white font-mono">{field.source1_value || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Source 2 Value: </span>
                    <span className="text-white font-mono">{field.source2_value || 'N/A'}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
