import type { ProductDetail, ProductVariantOption } from '@/lib/types';

export type SpecCardIconType =
  | 'droplet'
  | 'tank'
  | 'layers'
  | 'gauge'
  | 'pump'
  | 'membrane'
  | 'frame'
  | 'dimensions'
  | 'material'
  | 'compatibility'
  | 'power'
  | 'snowflake'
  | 'flame'
  | 'filter';

export interface SpecCardItem {
  id: string;
  label: string;
  value: string;
  icon: SpecCardIconType;
}

type SpecEntry = {
  id: number;
  group: string;
  key: string;
  value: string;
};

function normalizeKey(key: string): string {
  return key
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function cleanSpecValue(raw: string): string {
  return raw
    .replace(/\s+/g, ' ')
    .replace(/LITRES PER HOUR/gi, 'LPH')
    .replace(/LITERS PER HOUR/gi, 'LPH')
    .replace(/LITRE\b/gi, 'Litre')
    .replace(/LITRES\b/gi, 'Litres')
    .trim();
}

function formatTechnologyValue(
  specs: SpecEntry[],
  shortDescription?: string | null
): string | null {
  const special = findSpec(specs, ['special filters', 'purification stages', 'stages', 'filtration stages']);
  if (special) {
    return cleanSpecValue(special.value);
  }

  const tech = findSpec(specs, ['technology', 'purification technology', 'filtration type', 'type']);
  const filters = findSpec(specs, ['filters', 'media', 'filteration', 'filtration']);

  // Check if short description or filters mention specific stages like RO + UV + UF + Copper
  if (filters) {
    const fUpper = filters.value.toUpperCase();
    const parts: string[] = [];
    if (!tech || /REVERSE OSMOSIS|\bRO\b/i.test(tech.value)) {
      if (/REVERSE OSMOSIS|\bRO\b/i.test(tech?.value || shortDescription || '')) {
        parts.push('RO');
      }
    }
    if (/\bUV\s*LED\b/i.test(fUpper) || /\bUV\s*LED\b/i.test(shortDescription || '')) {
      parts.push('UV LED');
    } else if (/\bUV\b/i.test(fUpper)) {
      parts.push('UV');
    }
    if (/\bUF\b/i.test(fUpper)) parts.push('UF');
    if (/COPPER\s*ALKALINE/i.test(fUpper)) {
      parts.push('Copper Alkaline');
    } else if (/COPPER/i.test(fUpper)) {
      parts.push('Copper');
    } else if (/ALKALINE/i.test(fUpper)) {
      parts.push('Alkaline');
    } else if (/MINERAL/i.test(fUpper)) {
      parts.push('Minerals');
    }
    if (parts.length >= 2) {
      return parts.join(' + ');
    }
  }

  if (tech) {
    const v = tech.value.trim();
    if (/^REVERSE OSMOSIS SYSTEM$/i.test(v)) return 'Reverse Osmosis (RO)';
    return toTitleCaseIfUpper(cleanSpecValue(v));
  }

  return null;
}

function toTitleCaseIfUpper(val: string): string {
  const letters = val.replace(/[^a-zA-Z]/g, '');
  if (!letters) return val;
  const upperRatio = (val.match(/[A-Z]/g)?.length || 0) / letters.length;
  if (upperRatio < 0.78 || val.length <= 6) return val;
  const keepUpper = new Set([
    'RO',
    'UV',
    'UF',
    'LED',
    'TDS',
    'PPM',
    'LPH',
    'GPD',
    'SS',
    'MS',
    'FRP',
    'ABS',
    'PVC',
    'UPVC',
    'PP',
    'TFC',
    'SMPS',
    'DC',
    'AC',
    'BIS',
    'NSF',
    'HP',
    'KG',
    'CM2',
    'PH',
    'MOC',
  ]);
  return val
    .split(/\s+/)
    .map((word) => {
      const bare = word.replace(/[^A-Za-z0-9]/g, '').toUpperCase();
      if (keepUpper.has(bare)) return word.toUpperCase();
      if (/^\d/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(' ');
}

function findSpec(specs: SpecEntry[], candidates: string[]): SpecEntry | undefined {
  for (const cand of candidates) {
    const normCand = normalizeKey(cand);
    const exact = specs.find((s) => normalizeKey(s.key) === normCand && s.value.trim().length > 0);
    if (exact) return exact;
  }
  for (const cand of candidates) {
    const normCand = normalizeKey(cand);
    const partial = specs.find(
      (s) => normalizeKey(s.key).includes(normCand) && s.value.trim().length > 0
    );
    if (partial) return partial;
  }
  return undefined;
}

function inferCapacityFromName(name: string): string | null {
  const match = name.match(/\b(\d+(?:\.\d+)?)\s*(LPH|L\/H|GPD)\b/i);
  if (match) {
    return `${match[1]} ${match[2].toUpperCase()}`;
  }
  return null;
}

/**
 * Extracts up to 4 verified, category-appropriate specification cards from actual product data.
 * Never fabricates missing values.
 */
export function buildSpecificationCards(
  product: ProductDetail,
  specs: SpecEntry[]
): SpecCardItem[] {
  const catSlug = (product.category?.slug || '').toLowerCase();
  const catName = (product.category?.name || '').toLowerCase();
  const cards: SpecCardItem[] = [];
  const usedValues = new Set<string>();

  const pushCard = (id: string, label: string, rawValue: string | null | undefined, icon: SpecCardIconType) => {
    if (cards.length >= 4) return;
    if (!rawValue) return;
    const cleaned = toTitleCaseIfUpper(cleanSpecValue(rawValue));
    if (!cleaned || cleaned === '-' || cleaned.toLowerCase() === 'n/a') return;
    const dedupeKey = `${label.toLowerCase()}::${cleaned.toLowerCase()}`;
    if (usedValues.has(dedupeKey)) return;
    usedValues.add(dedupeKey);
    cards.push({ id, label, value: cleaned, icon });
  };

  const isCommercialIndustrial =
    catSlug.includes('commercial') ||
    catSlug.includes('industrial-ro') ||
    (catName.includes('commercial') || catName.includes('industrial ro'));

  const isDispenser = catSlug.includes('dispenser') || catName.includes('dispenser');

  const isSpares =
    catSlug.includes('spare') ||
    catSlug.includes('filter') ||
    catSlug.includes('membrane') ||
    catName.includes('spare') ||
    catName.includes('membrane');

  if (isCommercialIndustrial) {
    const cap = findSpec(specs, ['purification capacity', 'capacity', 'flow rate', 'output capacity']);
    pushCard('capacity', 'Plant Capacity', cap?.value || inferCapacityFromName(product.name), 'droplet');

    const mem = findSpec(specs, ['membrane', 'membrane housing', 'membrane type']);
    pushCard('membrane', 'Membrane', mem?.value, 'membrane');

    const pump = findSpec(specs, ['high pressure pump', 'pump', 'raw water pump']);
    pushCard('pump', 'High Pressure Pump', pump?.value, 'pump');

    const frame = findSpec(specs, ['skid', 'frame material', 'moc', 'body material', 'skid dimension']);
    pushCard('frame', frame && normalizeKey(frame.key).includes('dimension') ? 'Skid Dimension' : 'Frame / Skid', frame?.value, 'frame');

    const pressure = findSpec(specs, ['working pressure', 'operating pressure', 'pressure guage', 'pressure gauge']);
    pushCard('pressure', 'Operating Pressure', pressure?.value, 'gauge');

    const tech = formatTechnologyValue(specs, product.shortDescription);
    pushCard('tech', 'Technology', tech, 'layers');
  } else if (isDispenser) {
    const storage = findSpec(specs, ['storage capacity', 'tank capacity', 'storage']);
    pushCard('storage', 'Storage Capacity', storage?.value, 'tank');

    const cooling = findSpec(specs, ['cooling capacity', 'cold water', 'cooling']);
    pushCard('cooling', 'Cooling Capacity', cooling?.value, 'snowflake');

    const heating = findSpec(specs, ['heating capacity', 'hot water', 'heating']);
    pushCard('heating', 'Heating Capacity', heating?.value, 'flame');

    const dispensing = findSpec(specs, ['dispensing', 'taps', 'faucets', 'dispensing options']);
    pushCard('dispensing', 'Dispensing Options', dispensing?.value, 'droplet');

    const cap = findSpec(specs, ['purification capacity', 'capacity']);
    pushCard('capacity', 'Purification Capacity', cap?.value || inferCapacityFromName(product.name), 'droplet');

    const tech = formatTechnologyValue(specs, product.shortDescription);
    pushCard('tech', 'Technology', tech, 'layers');

    const power = findSpec(specs, ['total power consumption', 'power', 'operating voltage']);
    pushCard('power', 'Power / Voltage', power?.value, 'power');
  } else if (isSpares) {
    const filterType = findSpec(specs, ['type', 'media', 'filteration', 'filtration', 'special function']);
    pushCard('type', 'Filter / Part Type', filterType?.value, 'filter');

    const dims = findSpec(specs, ['dimension', 'product dimension', 'size', 'length', 'dia', 'in / out']);
    pushCard('dimensions', 'Dimensions / Size', dims?.value, 'dimensions');

    const mat = findSpec(specs, ['moc', 'material', 'colour', 'weight', 'net weight', 'package']);
    pushCard(
      'material',
      mat && normalizeKey(mat.key).includes('weight')
        ? 'Weight'
        : mat && normalizeKey(mat.key).includes('package')
          ? 'Package'
          : 'Material',
      mat?.value,
      'material'
    );

    const compat = findSpec(specs, ['used in', 'used for', 'application', 'compatibility', 'max flow rate', 'working pressure']);
    pushCard(
      'compatibility',
      compat && normalizeKey(compat.key).includes('pressure')
        ? 'Working Pressure'
        : compat && normalizeKey(compat.key).includes('flow')
          ? 'Max. Flow Rate'
          : 'Compatibility',
      compat?.value,
      'compatibility'
    );
  } else {
    // Domestic RO Systems & default water purifiers
    const cap = findSpec(specs, ['purification capacity', 'capacity', 'flow rate']);
    pushCard('capacity', 'Purification Capacity', cap?.value || inferCapacityFromName(product.name), 'droplet');

    const storage = findSpec(specs, ['storage capacity', 'tank capacity', 'storage']);
    pushCard('storage', 'Storage Capacity', storage?.value, 'tank');

    const tech = formatTechnologyValue(specs, product.shortDescription);
    pushCard('tech', 'Technology', tech, 'layers');

    const tds = findSpec(specs, ['max operation tds', 'max operating tds', 'operating tds', 'max tds', 'tds']);
    pushCard('tds', 'Max. Operating TDS', tds?.value, 'gauge');

    // Fallbacks only if fewer than 4
    const mem = findSpec(specs, ['membrane', 'membrane type']);
    pushCard('membrane', 'Membrane', mem?.value, 'membrane');

    const pump = findSpec(specs, ['pump']);
    pushCard('pump', 'Booster Pump', pump?.value, 'pump');

    const install = findSpec(specs, ['installation']);
    pushCard('install', 'Installation', install?.value, 'frame');
  }

  // Generic fallback from remaining specs if still < 4 and specs exist
  if (cards.length < 4) {
    const skipKeys = new Set(['model', 'brand', 'country of origin', 'packing list', 'packing size']);
    for (const s of specs) {
      if (cards.length >= 4) break;
      const nk = normalizeKey(s.key);
      if (skipKeys.has(nk)) continue;
      if (s.value.length > 48) continue;
      pushCard(`spec-${s.id}`, toTitleCaseIfUpper(s.key.replace(/\s*-\s*$/, '')), s.value, 'layers');
    }
  }

  return cards;
}

/**
 * Generates concise, factual product highlights strictly from verified product data.
 */
export function buildProductHighlights(
  product: ProductDetail,
  specs: SpecEntry[]
): string[] {
  const highlights: string[] = [];
  const seen = new Set<string>();

  const add = (text: string | null | undefined) => {
    if (!text) return;
    const cleaned = text.replace(/\s+/g, ' ').trim();
    if (!cleaned || cleaned.length < 4) return;
    const key = cleaned.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    highlights.push(cleaned);
  };

  // 1. Verified admin geoKeyFacts take top priority
  if (Array.isArray(product.geoKeyFacts) && product.geoKeyFacts.length > 0) {
    for (const fact of product.geoKeyFacts) {
      if (highlights.length >= 6) break;
      add(fact);
    }
  }

  // 2. Synthesize clean highlights from verified specifications
  if (highlights.length < 5) {
    const install = findSpec(specs, ['installation']);
    const cap = findSpec(specs, ['purification capacity', 'capacity']);
    if (install && cap) {
      add(`${toTitleCaseIfUpper(install.value)} ${cleanSpecValue(cap.value)} water purification system`);
    } else if (cap) {
      add(`Purification capacity: ${cleanSpecValue(cap.value)}`);
    }

    const tech = formatTechnologyValue(specs, product.shortDescription);
    if (tech) {
      add(`${tech} purification`);
    }

    const storage = findSpec(specs, ['storage capacity', 'tank capacity']);
    if (storage) {
      add(`${toTitleCaseIfUpper(cleanSpecValue(storage.value))} storage tank`);
    }

    const pump = findSpec(specs, ['high pressure pump', 'pump']);
    const mem = findSpec(specs, ['membrane']);
    if (pump && mem) {
      add(`${toTitleCaseIfUpper(pump.value)} pump & ${toTitleCaseIfUpper(mem.value)} membrane`);
    } else if (pump) {
      add(`Pump: ${toTitleCaseIfUpper(pump.value)}`);
    } else if (mem) {
      add(`Membrane: ${toTitleCaseIfUpper(mem.value)}`);
    }

    const tds = findSpec(specs, ['max operation tds', 'max operating tds', 'operating tds']);
    if (tds) {
      add(`Max. operating TDS: ${cleanSpecValue(tds.value)}`);
    }

    const packing = findSpec(specs, ['packing list']);
    if (packing && packing.value.length <= 72) {
      add(`Includes: ${toTitleCaseIfUpper(packing.value)}`);
    }

    const usedIn = findSpec(specs, ['used in', 'used for', 'application']);
    if (usedIn && highlights.length < 5) {
      add(`Application: ${toTitleCaseIfUpper(usedIn.value)}`);
    }

    const moc = findSpec(specs, ['moc', 'material', 'skid']);
    if (moc && highlights.length < 5) {
      add(`Build material: ${toTitleCaseIfUpper(moc.value)}`);
    }
  }

  // 3. Verified use cases
  if (Array.isArray(product.useCases) && product.useCases.length > 0 && highlights.length < 5) {
    add(`Suitable for ${product.useCases.slice(0, 3).join(', ')}`);
  }

  // 4. Fallback to first few specs if sparse product
  if (highlights.length < 3) {
    for (const s of specs) {
      if (highlights.length >= 5) break;
      const nk = normalizeKey(s.key);
      if (nk === 'model' || nk === 'country of origin') continue;
      add(`${toTitleCaseIfUpper(s.key)}: ${toTitleCaseIfUpper(cleanSpecValue(s.value))}`);
    }
  }

  return highlights.slice(0, 6);
}

export function formatVariantLabel(v: ProductVariantOption): string {
  if (v.variantName && v.variantName.trim()) return v.variantName.trim();
  const entries = Object.entries(v.attributes || {});
  if (entries.length > 0) {
    return entries.map(([k, val]) => `${k}: ${val}`).join(' • ');
  }
  return v.sku || 'Standard';
}

export function extractMaintenanceSpecs(specs: SpecEntry[]): Array<{ label: string; value: string }> {
  const keys: Array<{ label: string; candidates: string[] }> = [
    { label: 'Installation Type', candidates: ['installation'] },
    { label: 'Recommended Filter Life', candidates: ['filter life'] },
    { label: 'Min. Inlet Pressure / Temp', candidates: ['min inlet pressure', 'working pressure'] },
    { label: 'Input Power Supply', candidates: ['input voltage', 'operating voltage'] },
    { label: 'Box / Packing Contents', candidates: ['packing list'] },
  ];

  const out: Array<{ label: string; value: string }> = [];
  for (const item of keys) {
    const found = findSpec(specs, item.candidates);
    if (found) {
      out.push({ label: item.label, value: toTitleCaseIfUpper(cleanSpecValue(found.value)) });
    }
  }
  return out;
}
