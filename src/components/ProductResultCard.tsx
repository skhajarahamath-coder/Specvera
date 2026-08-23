import React from 'react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  Sparkles, 
  HelpCircle, 
  CheckCircle2, 
  CheckCheck, 
  Copy, 
  Check, 
  Layers,
  ArrowDownToLine,
  RefreshCw
} from 'lucide-react';
import { ProcessedProduct, ProductField } from '../types';
import { FieldRow } from './FieldRow';

interface ProductResultCardProps {
  product: ProcessedProduct;
  onUpdateField: (updatedField: ProductField) => void;
  onApproveAllInferred: () => void;
  onSaveToBatch: () => void;
  isSavedInBatch: boolean;
}

export const ProductResultCard: React.FC<ProductResultCardProps> = ({
  product,
  onUpdateField,
  onApproveAllInferred,
  onSaveToBatch,
  isSavedInBatch,
}) => {
  const [copied, setCopied] = React.useState(false);
  const { trustBreakdown, fields } = product;

  const handleCopyJson = () => {
    const exportObject = {
      productName: product.productName,
      trustScore: product.trustScore,
      status: trustBreakdown.label,
      specifications: fields.reduce((acc, f) => {
        acc[f.field] = {
          value: f.value,
          status: f.status,
          confidence: f.confidence,
          reasoning: f.reasoning,
        };
        return acc;
      }, {} as Record<string, any>),
      processedAt: product.processedAt,
    };
    navigator.clipboard.writeText(JSON.stringify(exportObject, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreBadgeStyles = () => {
    switch (trustBreakdown.colorVariant) {
      case 'green':
        return {
          bg: 'bg-emerald-50 text-emerald-800 border-emerald-300',
          ring: 'text-emerald-600',
          progress: 'bg-emerald-500',
          pill: 'bg-emerald-100 text-emerald-800 border-emerald-200',
        };
      case 'yellow':
        return {
          bg: 'bg-amber-50 text-amber-900 border-amber-300',
          ring: 'text-amber-500',
          progress: 'bg-amber-500',
          pill: 'bg-amber-100 text-amber-800 border-amber-200',
        };
      case 'red':
      default:
        return {
          bg: 'bg-rose-50 text-rose-900 border-rose-300',
          ring: 'text-rose-600',
          progress: 'bg-rose-500',
          pill: 'bg-rose-100 text-rose-800 border-rose-200',
        };
    }
  };

  const styles = getScoreBadgeStyles();

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Top Banner: Product Title & Trust Score */}
      <div className="p-5 sm:p-6 border-b border-slate-200 bg-slate-50/60">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Left: Product Name Title */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Active Catalog Entity
              </span>
              {isSavedInBatch && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-blue-100 text-blue-800 border border-blue-200">
                  <Check className="w-3 h-3 text-blue-600" />
                  Synced to Batch Table
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {product.productName || 'Processed Product Entry'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Processed at {new Date(product.processedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })} • 10 Standard Schema Attributes
            </p>
          </div>

          {/* Right: Trust Score Badge (0-100) */}
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-3 px-4 py-2.5 rounded-lg border shadow-xs ${styles.bg}`}>
              <div className="text-center">
                <div className="text-xs font-bold uppercase tracking-wider opacity-80">Trust Score</div>
                <div className="text-3xl font-extrabold tracking-tight font-mono">{product.trustScore}</div>
              </div>
              <div className="h-9 w-px bg-slate-300/60 mx-0.5" />
              <div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${styles.pill}`}>
                  {trustBreakdown.label}
                </span>
                <div className="text-[11px] text-slate-500 font-medium mt-1">
                  {product.trustScore >= 80 ? 'Catalog Verified' : product.trustScore >= 50 ? 'Discrepancies flagged' : 'Major gaps / conflicts'}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Score Telemetry Breakdown Strip */}
        <div className="mt-4 pt-3.5 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-slate-500 font-medium mr-1">Audit Breakdown:</span>
            
            {trustBreakdown.conflictCount > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold bg-red-100 text-red-800 border border-red-200">
                <AlertTriangle className="w-3 h-3 text-red-600" />
                {trustBreakdown.conflictCount} Conflict{trustBreakdown.conflictCount !== 1 ? 's' : ''} (-{trustBreakdown.conflictCount * 15})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-medium bg-slate-100 text-slate-600">
                0 Conflicts
              </span>
            )}

            {trustBreakdown.inferredCount > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                <Sparkles className="w-3 h-3 text-indigo-600" />
                {trustBreakdown.inferredCount} Inferred (-{trustBreakdown.inferredCount * 5})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-medium bg-slate-100 text-slate-600">
                0 Inferred
              </span>
            )}

            {trustBreakdown.missingCount > 0 ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                <HelpCircle className="w-3 h-3 text-amber-600" />
                {trustBreakdown.missingCount} Missing (-{trustBreakdown.missingCount * 10})
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-medium bg-slate-100 text-slate-600">
                0 Missing
              </span>
            )}

            {trustBreakdown.verifiedCount > 0 && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                {trustBreakdown.verifiedCount} Verified (+{trustBreakdown.verifiedCount * 15} pts saved)
              </span>
            )}
          </div>

          {/* Quick Bulk Action Bar */}
          <div className="flex items-center gap-2">
            {trustBreakdown.inferredCount > 0 && (
              <button
                type="button"
                onClick={onApproveAllInferred}
                className="px-2.5 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded text-xs font-semibold flex items-center gap-1 transition-colors"
                title="Approve all AI inferred fields in one click"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Approve All Inferred (+{trustBreakdown.inferredCount * 5} Score)
              </button>
            )}

            <button
              type="button"
              onClick={handleCopyJson}
              className="px-2.5 py-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded text-xs font-medium flex items-center gap-1 transition-colors"
              title="Copy structured product entry JSON"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied!' : 'Copy JSON'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Field Rows List */}
      <div className="p-5 sm:p-6 flex-1 overflow-y-auto space-y-2.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 px-1">
          <span>Schema Field & Provenance</span>
          <span>Catalog Value & Actions</span>
        </div>

        {fields.map((field) => (
          <FieldRow
            key={field.field}
            field={field}
            onUpdateField={onUpdateField}
          />
        ))}
      </div>
    </div>
  );
};
