import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATASET_PATH = resolve(__dirname, '../data/eu-82-allergens.json');

export const LEAVE_ON_THRESHOLD_PCT = 0.001;
export const LEAVE_ON_THRESHOLD_PPM = 10;
export const RINSE_OFF_THRESHOLD_PCT = 0.01;
export const RINSE_OFF_THRESHOLD_PPM = 100;

let cachedDataset = null;

/** Load the canonical 80-entry Annex III dataset from disk. */
export function loadEuAllergensDataset() {
  if (!cachedDataset) {
    cachedDataset = JSON.parse(readFileSync(DATASET_PATH, 'utf8'));
  }
  return cachedDataset;
}

/** Normalize an INCI string or Annex III entry number for matching. */
function normalizeKey(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

/**
 * Look up an Annex III allergen entry by entry number (e.g. "344") or exact INCI name.
 */
export function findAllergenEntry(query) {
  const { entries } = loadEuAllergensDataset();
  const needle = normalizeKey(query);
  if (!needle) return null;
  return (
    entries.find(
      (item) => normalizeKey(item.entry) === needle || normalizeKey(item.inci) === needle
    ) || null
  );
}

/**
 * Screen aggregated allergen percentages in a finished cosmetic/perfume formula
 * against Commission Regulation (EU) 2023/1545 Annex III disclosure cutoffs.
 *
 * @param {Array<{ query: string, finishedPercent?: number, concentratePercent?: number }>} inputs
 * @param {{ productType?: 'leave-on' | 'rinse-off', fragranceDosagePercent?: number }} options
 */
export function screenFinishedFormulaAllergens(inputs, options = {}) {
  const productType = options.productType === 'rinse-off' ? 'rinse-off' : 'leave-on';
  const fragranceDosagePercent = options.fragranceDosagePercent;
  const thresholdPct =
    productType === 'rinse-off' ? RINSE_OFF_THRESHOLD_PCT : LEAVE_ON_THRESHOLD_PCT;
  const thresholdPpm =
    productType === 'rinse-off' ? RINSE_OFF_THRESHOLD_PPM : LEAVE_ON_THRESHOLD_PPM;

  if (!Array.isArray(inputs)) {
    throw new TypeError('inputs must be an array of allergen concentration records');
  }

  const summedByEntry = new Map();
  const unmatched = [];

  for (const row of inputs) {
    const matched = findAllergenEntry(row?.query);
    if (!matched) {
      unmatched.push(String(row?.query || ''));
      continue;
    }

    let finishedPct = row.finishedPercent;
    if (finishedPct === undefined && row.concentratePercent !== undefined) {
      if (!Number.isFinite(fragranceDosagePercent) || fragranceDosagePercent <= 0 || fragranceDosagePercent > 100) {
        throw new RangeError('Valid fragranceDosagePercent (0 < x <= 100) is required when passing concentratePercent');
      }
      finishedPct = (Number(row.concentratePercent) * Number(fragranceDosagePercent)) / 100;
    }

    if (!Number.isFinite(finishedPct) || finishedPct < 0 || finishedPct > 100) {
      throw new RangeError(`Invalid percentage for allergen "${matched.inci}": ${finishedPct}`);
    }

    const prev = summedByEntry.get(matched.entry) || {
      entry: matched.entry,
      inci: matched.inci,
      status: matched.status,
      kind: matched.kind,
      family: matched.family,
      finishedPercent: 0,
    };
    prev.finishedPercent = Number((prev.finishedPercent + finishedPct).toFixed(8));
    summedByEntry.set(matched.entry, prev);
  }

  const evaluated = [...summedByEntry.values()]
    .map((item) => {
      const finishedPpm = Number((item.finishedPercent * 10000).toFixed(4));
      return {
        ...item,
        finishedPpm,
        thresholdPercent: thresholdPct,
        thresholdPpm,
        requiresInciDisclosure: item.finishedPercent > thresholdPct,
      };
    })
    .sort((a, b) => Number(a.entry) - Number(b.entry));

  return {
    productType,
    thresholdPercent: thresholdPct,
    thresholdPpm,
    disclosedOnLabel: evaluated.filter((x) => x.requiresInciDisclosure),
    belowThreshold: evaluated.filter((x) => !x.requiresInciDisclosure),
    unmatchedQueries: unmatched,
  };
}
