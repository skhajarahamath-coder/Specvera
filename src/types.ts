export type FieldStatus = 'extracted' | 'conflict' | 'inferred' | 'missing' | 'verified';

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface ProductField {
  field: string;
  value: string;
  status: FieldStatus;
  confidence: ConfidenceLevel;
  reasoning: string;
  source1_value?: string;
  source2_value?: string;
  resolvedBy?: 'source1' | 'source2' | 'manual' | 'approved_inferred' | 'added_missing';
  originalStatus?: 'extracted' | 'conflict' | 'inferred' | 'missing';
  editedValue?: string;
}

export type TrustStatusLabel = 'Ready to publish' | 'Needs review' | 'Not ready';

export interface TrustScoreBreakdown {
  score: number;
  label: TrustStatusLabel;
  colorVariant: 'green' | 'yellow' | 'red';
  conflictCount: number;
  inferredCount: number;
  missingCount: number;
  verifiedCount: number;
  extractedCount: number;
}

export interface ProcessedProduct {
  id: string;
  productName: string;
  source1Text: string;
  source2Text?: string;
  fields: ProductField[];
  trustScore: number;
  trustBreakdown: TrustScoreBreakdown;
  processedAt: string;
  isCustomManual?: boolean;
}

export interface SamplePreset {
  id: string;
  name: string;
  description: string;
  tag: string;
  source1: string;
  source2: string;
}
