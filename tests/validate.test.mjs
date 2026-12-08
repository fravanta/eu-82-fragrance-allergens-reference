import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  findAllergenEntry,
  loadEuAllergensDataset,
  screenFinishedFormulaAllergens,
} from '../src/screen-allergens.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

test('dataset contains 80 unique active Annex III entries (24 legacy + 56 new2026)', () => {
  const dataset = loadEuAllergensDataset();
  assert.equal(dataset.entries.length, 80);
  assert.equal(dataset.counts.totalActiveAnnexIIIEntries, 80);
  assert.equal(dataset.counts.activeLegacyEntries, 24);
  assert.equal(dataset.counts.newOrExpanded2023_1545Entries, 56);
  assert.equal(dataset.counts.naturalOilsAndExtracts, 29);
  assert.equal(dataset.counts.aromaChemicalsAndGroups, 51);

  const uniqueEntries = new Set(dataset.entries.map((e) => e.entry));
  assert.equal(uniqueEntries.size, 80);
  assert.ok(!uniqueEntries.has('79'), 'Entry 79 HICC/Lyral is prohibited in Annex II');
  assert.ok(!uniqueEntries.has('83'), 'Entry 83 BMHCA/Lilial is prohibited in Annex II');
});

test('CSV export matches JSON entries row-for-row', () => {
  const dataset = loadEuAllergensDataset();
  const csvLines = readFileSync(resolve(REPO_ROOT, 'data/eu-82-allergens.csv'), 'utf8')
    .trim()
    .split(/\r?\n/);
  assert.equal(csvLines.length, 81);
  for (let i = 0; i < dataset.entries.length; i += 1) {
    const line = csvLines[i + 1];
    assert.ok(line.startsWith(`${dataset.entries[i].entry},`), `Row ${i + 1} entry mismatch`);
  }
});

test('screening engine sums duplicates and separates leave-on 0.001% vs rinse-off 0.01%', () => {
  const isoESuper = findAllergenEntry('344');
  assert.ok(isoESuper);
  assert.equal(isoESuper.inci, 'Tetramethyl Acetyloctahydronaphthalenes');

  // 20% fragrance oil load containing 0.004% Vanillin + direct 0.0005% = 0.0013% finished (> 0.001% leave-on cutoff)
  const leaveOn = screenFinishedFormulaAllergens(
    [
      { query: 'Vanillin', concentratePercent: 0.004 },
      { query: '346', finishedPercent: 0.0005 },
      { query: 'Menthol', concentratePercent: 0.002 }, // 0.0004% finished (<= 0.001%)
    ],
    { productType: 'leave-on', fragranceDosagePercent: 20 }
  );
  assert.equal(leaveOn.disclosedOnLabel.length, 1);
  assert.equal(leaveOn.disclosedOnLabel[0].entry, '346');
  assert.equal(leaveOn.disclosedOnLabel[0].finishedPpm, 13);
  assert.equal(leaveOn.belowThreshold.length, 1);

  // Same 0.0013% Vanillin in rinse-off stays below 0.01% (100 ppm) cutoff
  const rinseOff = screenFinishedFormulaAllergens(
    [{ query: '346', finishedPercent: 0.0013 }],
    { productType: 'rinse-off' }
  );
  assert.equal(rinseOff.disclosedOnLabel.length, 0);
  assert.equal(rinseOff.belowThreshold.length, 1);
});

test('canonical publisher identity stays consistent and clean', () => {
  const dataset = loadEuAllergensDataset();
  assert.equal(dataset.publisher.brand, 'Fravanta');
  assert.equal(dataset.publisher.website, 'https://fravanta.com/');
  assert.equal(dataset.publisher.unifiedSocialCreditCode, '91440101MA5CKWBDXN');
});
