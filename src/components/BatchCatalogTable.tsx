import React, { useState } from 'react';
import { 
  Database, 
  Download, 
  Trash2, 
  Eye, 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  FileJson, 
  Search, 
  Filter, 
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { ProcessedProduct } from '../types';

interface BatchCatalogTableProps {
  products: ProcessedProduct[];
  activeProductId: string | null;
  onSelectProduct: (product: ProcessedProduct) => void;
  onDeleteProduct: (productId: string) => void;
  onExportJson: () => void;
  onClearBatch: () => void;
}

export const BatchCatalogTable: React.FC<BatchCatalogTableProps> = ({
  products,
  activeProductId,
  onSelectProduct,
  onDeleteProduct,
  onExportJson,
  onClearBatch,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'Ready to publish' | 'Needs review' | 'Not ready'>('ALL');

  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.fields.some(f => f.value.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesFilter = statusFilter === 'ALL' || p.trustBreakdown.label === statusFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Table Header & Action Toolbar */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Database className="w-4 h-4 text-blue-600" />
              Catalog Batch View
            </h3>
            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-slate-200 text-slate-800">
              {products.length} Product{products.length !== 1 ? 's' : ''} Staged
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Accumulated session entries ready for catalog syndication and ERP export
          </p>
        </div>

        {/* Global Batch Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {products.length > 0 && (
            <>
              <button
                type="button"
                onClick={onClearBatch}
                className="px-2.5 py-1.5 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 border border-slate-300 hover:border-rose-300 rounded-md text-xs font-medium transition-colors flex items-center gap-1"
                title="Clear all accumulated batch items"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear All
              </button>

              <button
                type="button"
                onClick={onExportJson}
                className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-md text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                title="Download consolidated JSON catalog file"
              >
                <Download className="w-3.5 h-3.5 text-blue-400" />
                <span>Export Catalog as JSON</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filter and Search Bar */}
      {products.length > 0 && (
        <div className="p-3 border-b border-slate-100 bg-white flex flex-col sm:flex-row items-center justify-between gap-2.5 text-xs">
          <div className="relative w-full sm:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search processed products by name or spec..."
              className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-md text-xs focus:bg-white focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <span className="text-slate-500 font-medium flex items-center gap-1">
              <Filter className="w-3 h-3 text-slate-400" />
              Status Filter:
            </span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="px-2.5 py-1 bg-slate-50 border border-slate-200 rounded-md text-xs font-medium text-slate-800 focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="ALL">All Statuses ({products.length})</option>
              <option value="Ready to publish">Ready to publish</option>
              <option value="Needs review">Needs review</option>
              <option value="Not ready">Not ready</option>
            </select>
          </div>
        </div>
      )}

      {/* Table Container */}
      <div className="overflow-x-auto">
        {products.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-3">
              <Database className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-800">No Processed Catalog Items Yet</h4>
            <p className="text-xs text-slate-500 max-w-md mt-1 mb-4">
              Submit product spec sheets in the form above to build and stage your validated component catalog batch.
            </p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500">
            No processed products match your search or filter criteria.
          </div>
        ) : (
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-600 uppercase font-semibold text-[11px] tracking-wider">
                <th className="py-3 px-4">Product Name</th>
                <th className="py-3 px-3">Trust Score</th>
                <th className="py-3 px-3"># Conflicts</th>
                <th className="py-3 px-3"># Inferred Fields</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 font-sans">
              {filteredProducts.map((prod) => {
                const isActive = prod.id === activeProductId;
                const { trustBreakdown } = prod;

                const getStatusPill = () => {
                  switch (trustBreakdown.colorVariant) {
                    case 'green':
                      return (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                          Ready to publish
                        </span>
                      );
                    case 'yellow':
                      return (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-amber-100 text-amber-800 border border-amber-200">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          Needs review
                        </span>
                      );
                    case 'red':
                    default:
                      return (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-bold bg-rose-100 text-rose-800 border border-rose-200">
                          <AlertTriangle className="w-3 h-3 text-rose-600" />
                          Not ready
                        </span>
                      );
                  }
                };

                return (
                  <tr
                    key={prod.id}
                    className={`hover:bg-slate-50/80 transition-colors cursor-pointer ${
                      isActive ? 'bg-blue-50/40 font-medium' : ''
                    }`}
                    onClick={() => onSelectProduct(prod)}
                  >
                    {/* Product Name */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                        )}
                        <div>
                          <div className="font-bold text-slate-900 hover:text-blue-600 transition-colors">
                            {prod.productName}
                          </div>
                          <div className="text-[11px] text-slate-400 font-mono">
                            ID: {prod.id.slice(0, 8)} • {new Date(prod.processedAt).toLocaleTimeString()}
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Trust Score */}
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-2">
                        <span className={`font-mono font-bold text-sm px-2 py-0.5 rounded border ${
                          trustBreakdown.colorVariant === 'green'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : trustBreakdown.colorVariant === 'yellow'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}>
                          {prod.trustScore}
                        </span>
                      </div>
                    </td>

                    {/* Conflicts */}
                    <td className="py-3 px-3">
                      {trustBreakdown.conflictCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-red-700 font-bold bg-red-50 px-2 py-0.5 rounded border border-red-200">
                          <AlertTriangle className="w-3 h-3 text-red-500" />
                          {trustBreakdown.conflictCount} conflict{trustBreakdown.conflictCount !== 1 ? 's' : ''}
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">0</span>
                      )}
                    </td>

                    {/* Inferred */}
                    <td className="py-3 px-3">
                      {trustBreakdown.inferredCount > 0 ? (
                        <span className="inline-flex items-center gap-1 text-indigo-700 font-semibold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                          <Sparkles className="w-3 h-3 text-indigo-500" />
                          {trustBreakdown.inferredCount} inferred
                        </span>
                      ) : (
                        <span className="text-slate-400 font-medium">0</span>
                      )}
                    </td>

                    {/* Status */}
                    <td className="py-3 px-3">
                      {getStatusPill()}
                    </td>

                    {/* Actions */}
                    <td className="py-3 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(prod)}
                          className={`px-2.5 py-1 rounded text-xs font-semibold flex items-center gap-1 transition-colors ${
                            isActive
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                          }`}
                          title="Inspect and resolve fields in active editor"
                        >
                          <Eye className="w-3 h-3" />
                          <span>{isActive ? 'Active' : 'Inspect'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteProduct(prod.id)}
                          className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors"
                          title="Remove product from catalog batch"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};
