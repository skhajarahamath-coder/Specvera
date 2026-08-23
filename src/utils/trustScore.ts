import { ProductField, TrustScoreBreakdown, TrustStatusLabel } from '../types';

/**
 * Calculates Trust Score according to exact business rules:
 * - Start at 100
 * - Subtract 15 for each "conflict" field
 * - Subtract 5 for each "inferred" field
 * - Subtract 10 for each "missing" field
 * - (Extracted & Human-verified fields incur 0 penalty)
 * - Score clamped between 0 and 100
 */
export function calculateTrustScore(fields: ProductField[]): TrustScoreBreakdown {
  let score = 100;
  let conflictCount = 0;
  let inferredCount = 0;
  let missingCount = 0;
  let verifiedCount = 0;
  let extractedCount = 0;

  for (const field of fields) {
    if (field.status === 'conflict') {
      conflictCount += 1;
      score -= 15;
    } else if (field.status === 'inferred') {
      inferredCount += 1;
      score -= 5;
    } else if (field.status === 'missing') {
      missingCount += 1;
      score -= 10;
    } else if (field.status === 'verified') {
      verifiedCount += 1;
    } else if (field.status === 'extracted') {
      extractedCount += 1;
    }
  }

  score = Math.max(0, Math.min(100, score));

  let label: TrustStatusLabel;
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
