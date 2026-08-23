import React, { useState, useEffect } from 'react';
import { 
  AlertCircle, 
  RefreshCw, 
  Sparkles,
  Info
} from 'lucide-react';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { ProductResultCard } from './components/ProductResultCard';
import { BatchCatalogTable } from './components/BatchCatalogTable';
import { ExportModal } from './components/ExportModal';
import { SAMPLE_PRESETS } from './data/samples';
import { ProcessedProduct, ProductField, SamplePreset, TrustScoreBreakdown } from './types';

// Client-side Trust Score computation engine (0 - 100)
// Starts at 100 with deduction penalties for data quality risks:
// - Conflict: -15 pts per unverified conflict
// - Inferred: -5 pts per AI-inferred field
// - Missing: -10 pts per missing specification
export function calculateTrustScore(fields: ProductField[]): TrustScoreBreakdown {
  let score = 100;
  let conflictCount = 0;
  let inferredCount = 0;
  let missingCount = 0;
  let verifiedCount = 0;
  let extractedCount = 0;

  for (const f of fields) {
    if (f.status === 'conflict') {
      conflictCount++;
      score -= 15;
    } else if (f.status === 'inferred') {
      inferredCount++;
      score -= 5;
    } else if (f.status === 'missing') {
      missingCount++;
      score -= 10;
    } else if (f.status === 'verified') {
      verifiedCount++;
    } else if (f.status === 'extracted') {
      extractedCount++;
    }
  }

  // Bound score between 0 and 100
  score = Math.max(0, Math.min(100, score));

  let label: 'Ready to publish' | 'Needs review' | 'Not ready';
  let colorVariant: 'green' | 'yellow' | 'red';

  if (score >= 80) {
    label = 'Ready to publish';
    colorVariant = 'green';
  } else if (score >= 50) {
    label = 'Needs review';
    colorVariant = 'yellow';
  } else {
    label = 'Not ready';
    colorVariant = 'red';
  }

  return {
    score,
    label,
    colorVariant,
    conflictCount,
    inferredCount,
    missingCount,
    verifiedCount,
    extractedCount,
  };
}

export default function App() {
  const [source1, setSource1] = useState<string>('');
  const [source2, setSource2] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoNotice, setInfoNotice] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<ProcessedProduct | null>(null);
  const [batchProducts, setBatchProducts] = useState<ProcessedProduct[]>([]);
  const [totalConflictsResolved, setTotalConflictsResolved] = useState<number>(0);
  const [isExportModalOpen, setIsExportModalOpen] = useState<boolean>(false);

  // Load the initial Molex sample into form on start
  useEffect(() => {
    const molexSample = SAMPLE_PRESETS[0];
    setSource1(molexSample.source1);
    setSource2(molexSample.source2);
  }, []);

  // Handle Loading a sample preset into the input textareas
  const handleLoadSample = (preset: SamplePreset) => {
    setSource1(preset.source1);
    setSource2(preset.source2);
    setErrorMessage(null);
    setInfoNotice(null);
  };

  // Handle Clearing the input form
  const handleClearForm = () => {
    setSource1('');
    setSource2('');
    setErrorMessage(null);
    setInfoNotice(null);
  };

  // Core execution function for processing specifications
  const executeProcessProduct = async (s1: string, s2: string) => {
    if (!s1.trim()) {
      setErrorMessage('Please enter Source 1 (Spec Sheet) text.');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setInfoNotice(null);

    try {
      const response = await fetch('/api/process-product', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source1: s1,
          source2: s2,
        }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server responded with status ${response.status}`);
      }

      const data = await response.json();
      if (!data || !Array.isArray(data.fields)) {
        throw new Error('Invalid schema received from processing engine.');
      }

      if (data.warning) {
        setInfoNotice(data.warning);
      }

      const rawFields: ProductField[] = data.fields;
      
      // Find or generate product name
      const nameField = rawFields.find(f => f.field.toLowerCase().includes('name'));
      const productName = nameField?.value && nameField.value !== 'Not specified' 
        ? nameField.value 
        : 'Industrial Component Specification';

      // Compute initial client-side Trust Score
      const trustBreakdown = calculateTrustScore(rawFields);

      const newProduct: ProcessedProduct = {
        id: `PROD-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        productName,
        source1Text: s1,
        source2Text: s2,
        fields: rawFields,
        trustScore: trustBreakdown.score,
        trustBreakdown,
        processedAt: new Date().toISOString(),
      };

      // Set active product
      setActiveProduct(newProduct);

      // Add to batch table (or update if matching ID)
      setBatchProducts((prev) => [newProduct, ...prev.filter(p => p.id !== newProduct.id)]);
    } catch (err: any) {
      console.error('Error processing product:', err);
      setErrorMessage(err.message || 'Failed to process product specifications. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Button handler for form submit
  const handleProcessProduct = () => {
    executeProcessProduct(source1, source2);
  };

  // Immediate load sample and inspect handler
  const handleLoadSampleAndInspect = (preset: SamplePreset) => {
    setSource1(preset.source1);
    setSource2(preset.source2);
    executeProcessProduct(preset.source1, preset.source2);
  };

  // Update a single field in the active product (e.g. after conflict resolution or manual edit)
  const handleUpdateField = (updatedField: ProductField) => {
    if (!activeProduct) return;

    // Check if this was a conflict resolution
    const prevField = activeProduct.fields.find(f => f.field === updatedField.field);
    if (prevField && prevField.status === 'conflict' && updatedField.status === 'verified') {
      setTotalConflictsResolved(prev => prev + 1);
    }

    const newFields = activeProduct.fields.map(f => 
      f.field === updatedField.field ? updatedField : f
    );

    const newTrustBreakdown = calculateTrustScore(newFields);

    const updatedProduct: ProcessedProduct = {
      ...activeProduct,
      fields: newFields,
      trustScore: newTrustBreakdown.score,
      trustBreakdown: newTrustBreakdown,
    };

    setActiveProduct(updatedProduct);

    // Synchronize changes to batch list
    setBatchProducts(prev => 
      prev.map(p => p.id === updatedProduct.id ? updatedProduct : p)
    );
  };

  // Approve all inferred fields for active product
  const handleApproveAllInferred = () => {
    if (!activeProduct) return;

    const newFields = activeProduct.fields.map(f => {
      if (f.status === 'inferred') {
        return {
          ...f,
          status: 'verified' as const,
          confidence: 'High' as const,
          resolvedBy: 'approved_inferred' as const,
          originalStatus: f.originalStatus || f.status,
          reasoning: `Human verified and approved AI inference (${f.value}). Original rationale: ${f.reasoning}`,
        };
      }
      return f;
    });

    const newTrustBreakdown = calculateTrustScore(newFields);

    const updatedProduct: ProcessedProduct = {
      ...activeProduct,
      fields: newFields,
      trustScore: newTrustBreakdown.score,
      trustBreakdown: newTrustBreakdown,
    };

    setActiveProduct(updatedProduct);
    setBatchProducts(prev => 
      prev.map(p => p.id === updatedProduct.id ? updatedProduct : p)
    );
  };

  // Select a product from batch to inspect in right panel
  const handleSelectProduct = (product: ProcessedProduct) => {
    setActiveProduct(product);
    // Smooth scroll to top of inspection card if on mobile
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Delete product from batch
  const handleDeleteProduct = (productId: string) => {
    setBatchProducts(prev => prev.filter(p => p.id !== productId));
    if (activeProduct?.id === productId) {
      setActiveProduct(null);
    }
  };

  // Clear entire batch
  const handleClearBatch = () => {
    if (window.confirm('Are you sure you want to clear all processed products from this session batch?')) {
      setBatchProducts([]);
      setActiveProduct(null);
    }
  };

  const isSavedInBatch = activeProduct 
    ? batchProducts.some(p => p.id === activeProduct.id) 
    : false;

  return (
    <div className="min-h-screen bg-[#0b0f19] text-slate-100 font-sans flex flex-col selection:bg-blue-900 selection:text-blue-200">
      {/* Top Application Header */}
      <Header 
        batchCount={batchProducts.length} 
        totalConflictsResolved={totalConflictsResolved} 
      />

      {/* Main Workspace Body */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full space-y-6">
        {/* Error Alert Banner */}
        {errorMessage && (
          <div className="p-4 bg-rose-950/80 border border-rose-800 rounded-xl flex items-start justify-between gap-3 shadow-lg shadow-rose-950/30">
            <div className="flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-400 mt-0.5 shrink-0" />
              <div>
                <h4 className="text-sm font-bold text-rose-200">Processing Error</h4>
                <p className="text-xs text-rose-300 mt-0.5">{errorMessage}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleProcessProduct}
              disabled={isLoading}
              className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-md text-xs font-semibold flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </button>
          </div>
        )}

        {/* Info Notice Banner */}
        {infoNotice && (
          <div className="p-3 bg-blue-950/70 border border-blue-800 rounded-xl flex items-center justify-between gap-3 text-xs text-blue-200">
            <div className="flex items-center gap-2">
              <Info className="w-4 h-4 text-blue-400 shrink-0" />
              <span>{infoNotice}</span>
            </div>
            <button 
              type="button" 
              onClick={() => setInfoNotice(null)}
              className="text-slate-400 hover:text-white px-2 py-0.5"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Top Split Panel (Left Input Panel vs Right Product Result Inspector) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Input Form (5 cols on lg) */}
          <div className="lg:col-span-5 h-full">
            <InputPanel
              source1={source1}
              setSource1={setSource1}
              source2={source2}
              setSource2={setSource2}
              onProcessProduct={handleProcessProduct}
              isLoading={isLoading}
              onLoadSample={handleLoadSample}
              onClear={handleClearForm}
            />
          </div>

          {/* Right Column: Active Inspection Card (7 cols on lg) */}
          <div className="lg:col-span-7 h-full">
            {activeProduct ? (
              <ProductResultCard
                product={activeProduct}
                onUpdateField={handleUpdateField}
                onApproveAllInferred={handleApproveAllInferred}
                onSaveToBatch={() => {
                  setBatchProducts(prev => [activeProduct, ...prev.filter(p => p.id !== activeProduct.id)]);
                }}
                isSavedInBatch={isSavedInBatch}
              />
            ) : (
              <div className="bg-slate-900/90 rounded-xl border border-slate-800 border-dashed p-10 flex flex-col items-center justify-center text-center h-full min-h-[480px]">
                <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center text-blue-400 mb-4 shadow-inner ring-1 ring-blue-500/20">
                  <Sparkles className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-white">Awaiting Product Specification</h3>
                <p className="text-xs text-slate-400 max-w-md mt-1 mb-5 leading-relaxed">
                  Paste manufacturer spec sheets or distributor listings on the left, or click <strong className="text-blue-400 font-semibold">"Load Sample Data & Inspect"</strong> to immediately trigger cross-source conflict detection, AI inference, and live trust scoring.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    const preset = SAMPLE_PRESETS[0];
                    handleLoadSampleAndInspect(preset);
                  }}
                  disabled={isLoading}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-lg text-xs font-bold shadow-md shadow-blue-950 transition-colors flex items-center gap-2 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin text-white" />
                      Processing Sample Data...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-blue-200" />
                      Load Sample Data & Inspect
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Section: Catalog Batch View & Export */}
        <div className="pt-2">
          <BatchCatalogTable
            products={batchProducts}
            activeProductId={activeProduct?.id || null}
            onSelectProduct={handleSelectProduct}
            onDeleteProduct={handleDeleteProduct}
            onExportJson={() => setIsExportModalOpen(true)}
            onClearBatch={handleClearBatch}
          />
        </div>
      </main>

      {/* Export Catalog Modal */}
      <ExportModal
        isOpen={isExportModalOpen}
        onClose={() => setIsExportModalOpen(false)}
        products={batchProducts}
      />
    </div>
  );
}
