import React from 'react';
import { Cpu, ShieldCheck, Database, Layers, Sparkles } from 'lucide-react';

interface HeaderProps {
  batchCount: number;
  totalConflictsResolved: number;
}

export const Header: React.FC<HeaderProps> = ({ batchCount, totalConflictsResolved }) => {
  return (
    <header className="border-b border-slate-200 bg-white shadow-xs sticky top-0 z-30">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Brand & Identity */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-lg bg-slate-900 flex items-center justify-center text-blue-400 shadow-sm ring-1 ring-slate-800">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-lg font-bold text-slate-900 tracking-tight">
                Industrial Product Intelligence Engine
              </h1>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200">
                v2.4 Pro
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium flex items-center gap-1.5 mt-0.5">
              <span>Domain:</span>
              <span className="text-slate-700 font-semibold">Electrical & Electronic Components</span>
              <span className="text-slate-300">•</span>
              <span className="text-slate-500">Connectors, Cables, Switches, Terminals</span>
            </p>
          </div>
        </div>

        {/* Global Catalog Telemetry */}
        <div className="flex items-center space-x-3 text-xs">
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-slate-700">
            <Database className="w-3.5 h-3.5 text-slate-500" />
            <span className="text-slate-500">Catalog Batch:</span>
            <span className="font-semibold text-slate-900">{batchCount} item{batchCount !== 1 ? 's' : ''}</span>
          </div>

          <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-slate-700">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-slate-500">Conflicts Resolved:</span>
            <span className="font-semibold text-emerald-700">{totalConflictsResolved}</span>
          </div>

          <div className="hidden lg:flex items-center space-x-1.5 px-2.5 py-1.5 bg-indigo-50 border border-indigo-200 rounded-md text-indigo-700 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
            <span>Gemini 3.7 Structured Extraction</span>
          </div>
        </div>
      </div>
    </header>
  );
};
