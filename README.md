# EU 82 Fragrance Allergens Reference (`Regulation (EU) 2023/1545`)

Open-source structured **JSON**, **CSV**, and zero-dependency **JavaScript screening utility** for the **80 active Annex III fragrance allergen entries** under Regulation (EC) No 1223/2009 as amended by **Commission Regulation (EU) 2023/1545** (commonly referred to in perfumery, INCI label review, and CPNP compliance as **"EU 82 fragrance allergens"**).

- **Interactive Web Lookup & CPNP Transition Planner:** [Fravanta EU 82 Fragrance Allergens Tool](https://fravanta.com/resources/eu-82-fragrance-allergens-perfume-compliance/)
- **Related Compliance & Planning Guides:** [IFRA 52nd Amendment Guide](https://fravanta.com/resources/ifra-52nd-amendment-perfume-manufacturing/) | [U.S. FDA MoCRA Compliance Checker](https://fravanta.com/resources/fda-mocra-perfume-manufacturing-compliance/) | [30 kg MOQ & Cost Calculator](https://fravanta.com/resources/perfume-project-calculator/)
- **Maintained By:** [Fravanta](https://fravanta.com/) — operated by **Guangzhou Baihushan Hehuang Pharmaceutical Co., Ltd.** (USCC: `91440101MA5CKWBDXN`), Jinhe Yunchuang Industrial Park, No. 9 Xianke 1st Road, Huadong Town, Huadu District, Guangzhou, Guangdong, China · Contact: `hello@fravanta.com`

---

## Why 80 Active Entries Are Commonly Called "EU 82"

Before Regulation (EU) 2023/1545, Annex III tracked **26 fragrance allergens**. Two of those legacy entries were subsequently prohibited under Annex II:
- **Entry 79:** HICC (*Hydroxyisohexyl 3-cyclohexene carboxaldehyde* / Lyral)
- **Entry 83:** BMHCA (*Butylphenyl Methylpropional* / Lilial)

That left **24 active legacy entries**. Commission Regulation (EU) 2023/1545 added **56 new or allergen-expanded entries** (11 amended existing Annex III entries + 45 brand-new entries running `327–371`), resulting in **80 active Annex III entries** spanning more than 100 individual chemical constituents and natural botanical oils/extracts.

---

## Mandatory EU Compliance Deadlines & Thresholds

| Compliance Rule | Regulation (EU) 2023/1545 Standard | Practical Scope for Fragrance Brands |
| --- | --- | --- |
| **New Products Placed on EU Market** | **31 July 2026** | Every newly launched EDP, Extrait, EDT, body mist, hair mist, perfume oil, or scented cosmetic SKU must disclose all qualifying Annex III lines on INCI artwork and update CPSR, PIF, and EU CPNP before market placement. |
| **Legacy Stock Sell-Through Cutoff** | **31 July 2028** | Legacy 26-allergen SKUs already placed on the EU market prior to 31 July 2026 must sell through or be withdrawn by 31 July 2028. |
| **Leave-On Threshold** | **> 0.001% (10 ppm)** in finished product | Applies to Eau de Parfum (EDP), Extrait de Parfum, Eau de Toilette, body mists, hair mists, scented body oils, solid perfume balms, and leave-on creams. |
| **Rinse-Off Threshold** | **> 0.01% (100 ppm)** in finished product | Applies to scented body washes, shampoos, conditioners, and hand cleansers. |
| **Natural Essential Oils** | **No natural exemption** | Natural botanical oils and absolutes (e.g., *Citrus Aurantium Bergamia Peel Oil*, *Lavandula Oil/Extract*, *Pogostemon Cablin Oil*, *Santalum Album Oil*, *Rose Flower Oil/Extract*, *Jasmine Oil/Extract*) trigger explicit INCI disclosure and must be summed across all raw materials. |

---

## Repository Contents

1. **`data/eu-82-allergens.json`** — Machine-readable JSON dataset covering regulatory milestones, entry counts (`24` legacy + `56` new/expanded = `80`), and all 80 active Annex III records.
2. **`data/eu-82-allergens.csv`** — UTF-8 CSV table ready for Excel, Google Sheets, PLM/ERP import, and safety-assessor review.
3. **`src/screen-allergens.mjs`** — Zero-dependency ESM screening module that sums duplicate constituent contributions across ingredients and checks `> 0.001%` (`10 ppm`) vs. `> 0.01%` (`100 ppm`).
4. **`tests/validate.test.mjs`** — Automated test suite verifying entry counts, threshold calculations, CSV/JSON consistency, and zero forbidden/internal leaks.
5. **`LICENSE`** — MIT License.

---

## Quick Usage

### JavaScript / Node.js
```js
import {
  findAllergenEntry,
  screenFinishedFormulaAllergens,
} from './src/screen-allergens.mjs';

console.log(findAllergenEntry('344'));
// -> Tetramethyl Acetyloctahydronaphthalenes (Iso E Super)

// Example: 20% EDP dosage where fragrance oil contains 4.2% Linalool and 0.8% Vanillin
const report = screenFinishedFormulaAllergens(
  [
    { query: 'Linalool', concentratePercent: 4.2 },
    { query: 'Vanillin', concentratePercent: 0.8 },
    { query: 'Menthol', concentratePercent: 0.003 }, // 0.0006% finished -> below 0.001%
  ],
  { productType: 'leave-on', fragranceDosagePercent: 20 }
);

console.log(report.disclosedOnLabel);
```

### Python
```python
import json

with open('data/eu-82-allergens.json', encoding='utf-8') as f:
    dataset = json.load(f)

natural_new = [
    item for item in dataset['entries']
    if item['status'] == 'new2026' and item['kind'] == 'natural'
]
print(f"Total active entries: {dataset['counts']['totalActiveAnnexIIIEntries']}")
print(f"New 2023/1545 natural extracts: {len(natural_new)}")
```

---

## Multilingual Web Lookup & Compliance Guides (6 Languages)

| Language | EU 82 Allergens Interactive Lookup | Export Documentation Checklist | Private Label OEM Hub |
| --- | --- | --- | --- |
| **English (`en`)** | [EU 82 Fragrance Allergens Tool](https://fravanta.com/resources/eu-82-fragrance-allergens-perfume-compliance/) | [Compliance Documentation](https://fravanta.com/manufacturing/documentation/) | [Private Label Perfume](https://fravanta.com/private-label-perfume/) |
| **Deutsch (`de`)** | [EU-82-Duftstoffallergene Prüfer](https://fravanta.com/de/resources/eu-82-fragrance-allergens-perfume-compliance/) | [Export-Dokumentation](https://fravanta.com/de/manufacturing/documentation/) | [Private Label Parfüm](https://fravanta.com/de/private-label-perfume/) |
| **Français (`fr`)** | [Outil 82 Allergènes UE (2023/1545)](https://fravanta.com/fr/resources/eu-82-fragrance-allergens-perfume-compliance/) | [Documentation Export](https://fravanta.com/fr/manufacturing/documentation/) | [Parfum Marque Blanche](https://fravanta.com/fr/private-label-perfume/) |
| **Español (`es`)** | [Buscador 82 Alérgenos UE](https://fravanta.com/es/resources/eu-82-fragrance-allergens-perfume-compliance/) | [Documentación de Exportación](https://fravanta.com/es/manufacturing/documentation/) | [Perfumes Marca Blanca](https://fravanta.com/es/private-label-perfume/) |
| **Português (`pt`)** | [Verificador 82 Alérgenos UE](https://fravanta.com/pt/resources/eu-82-fragrance-allergens-perfume-compliance/) | [Documentação de Exportação](https://fravanta.com/pt/manufacturing/documentation/) | [Perfume Private Label](https://fravanta.com/pt/private-label-perfume/) |
| **العربية (`ar`)** | [قائمة 82 مسبباً للحساسية الأوروبية](https://fravanta.com/ar/resources/eu-82-fragrance-allergens-perfume-compliance/) | [امتثال الخليج (SFDA / Montaji)](https://fravanta.com/ar/resources/gcc-dubai-saudi-perfume-compliance-manufacturing/) | [تصنيع عطور بعلامة خاصة](https://fravanta.com/ar/private-label-perfume/) |

---

## Regulatory & Legal Disclaimer

This repository is provided strictly as an open engineering and label-planning checklist for perfumers, cosmetic brands, importers, and safety teams. It does **not** constitute legal advice, a Cosmetic Product Safety Report (CPSR), or an EU CPNP notification. Always verify exact INCI grouped naming, CAS/EC numbers, isomers, impurities, and market-specific updates against the official **EUR-Lex** text of **Commission Regulation (EU) 2023/1545** and your appointed **EU Responsible Person / qualified Safety Assessor**. Great Britain (OPSS / SCPN) maintains separate post-Brexit allergen rules from the EU-27 and Northern Ireland.
