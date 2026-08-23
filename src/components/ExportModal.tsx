import React, { useState } from 'react';
import { X, Download, Copy, Check, FileJson, CheckCircle2 } from 'lucide-react';
import { ProcessedProduct } from '../types';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: ProcessedProduct[];
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  products,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const catalogPayload = {
    exportedAt: new Date().toISOString(),
    schemaVersion: '2.0-industrial-standard',
    itemCount: products.length,
    catalog: products.map((p) => ({
      productId: p.id,
      productName: p.productName,
      trustScore: p.trustScore,
      status: p.trustBreakdown.label,
      specifications: p.fields.reduce((acc, field) => {
        acc[field.field] = {
          value: field.value,
          status: field.status,
          confidence: field.confidence,
          reasoning: field.reasoning,
          ...(field.source1_value ? { source1_value: field.source1_value } : {}),
          ...(field.source2_value ? { source2_value: field.source2_value } : {}),
          ...(field.resolvedBy ? { resolvedBy: field.resolvedBy } : {}),
        };
        return acc;
      }, {} as Record<string, any>),
      provenance: {
        source1_text: p.source1Text,
        source2_text: p.source2Text || null,
        processedAt: p.processedAt,
      },
    })),
  };

  const jsonString = JSON.stringify(catalogPayload, null, 2);

  const handleDownload = () => {
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `industrial-catalog-export-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Modal Header */}
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-blue-100 flex items-center justify-center text-blue-700">
              <FileJson className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                Export Catalog JSON Payload
              </h3>
              <p className="text-xs text-slate-500">
                {products.length} validated product{products.length !== 1 ? 's' : ''} with full provenance schema
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* JSON Code Viewer */}
        <div className="p-4 flex-1 overflow-y-auto bg-slate-950 font-mono text-xs text-slate-200 leading-relaxed">
          <pre className="whitespace-pre-wrap">{jsonString}</pre>
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-500 font-mono">
            Size: {(new Blob([jsonString]).size / 1024).toFixed(1)} KB
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-md text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'Copied to Clipboard' : 'Copy JSON'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
            >
              <Download className="w-4 h-4" />
              <span>Download .json File</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
