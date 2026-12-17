// Generation data and equipment specs for the solar calculator.
// Generation is units (kWh) made by 1 kWp in each month, from PVGIS 5.3 (European Commission JRC),
// ERA5 weather 2005-2023, south facing, 20 degree tilt, 14% system loss. Fetched December 2026.

export const CITIES = {
  nagpur: { en: 'Nagpur', hi: 'नागपुर', mr: 'नागपूर', months: [145.4, 139.36, 153.59, 145.41, 139.26, 104.94, 75.38, 81.75, 101.21, 133.39, 134.24, 140.92] },
  wardha: { en: 'Wardha', hi: 'वर्धा', mr: 'वर्धा', months: [145.53, 139.12, 152.98, 143.8, 138.77, 104.8, 77.31, 84.2, 101.62, 133.05, 133.4, 140.96] },
};
export type City = keyof typeof CITIES;

export const CONDITIONS = {
  normal: { name: 'Normal house (thodi dhool, kabhi light jaana)', f: 0.92 },
  best: { name: 'Best (naye saaf panel, koi shadow nahi)', f: 1 },
  poor: { name: 'Zyada dhool ya thodi shadow', f: 0.82 },
};
export type Cond = keyof typeof CONDITIONS;

export const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export const SHEET_KW = [1, 2, 3, 3.3, 3.5, 4];

export type Panel = { id: string; name: string; w: number; voc: number; vmp: number; imp: number; dcr: boolean; own?: boolean };
// Voc / Vmp / Imp are STC values from published datasheets (540 and 555: closest published sheet or listing).
// Makers revise datasheets, so the page tells installers to confirm on the panel sticker.
export const PANELS: Panel[] = [
  { id: 'waaree-540', name: 'Waaree 540W DCR', w: 540, voc: 50.0, vmp: 41.6, imp: 13.0, dcr: true },
  { id: 'adani-555', name: 'Adani 555W DCR', w: 555, voc: 51.5, vmp: 43.05, imp: 12.91, dcr: true },
  { id: 'waaree-580', name: 'Waaree 580W DCR', w: 580, voc: 52.5, vmp: 44.01, imp: 13.18, dcr: true },
  { id: 'waaree-585', name: 'Waaree 585W DCR', w: 585, voc: 52.7, vmp: 44.15, imp: 13.25, dcr: true },
  { id: 'adani-610', name: 'Adani 610W DCR', w: 610, voc: 49.0, vmp: 40.8, imp: 14.96, dcr: true },
  { id: 'adani-620', name: 'Adani 620W DCR', w: 620, voc: 49.6, vmp: 41.4, imp: 14.99, dcr: true },
];

export type Inverter = { id: string; name: string; kw: number; maxV: number; startV: number; maxA: number; maxDcPct: number; own?: boolean };
// Polycab PSIS single phase, single MPPT, on-grid (Polycab datasheet, 1-4 kW).
const psis = (code: string, kw: number): Inverter => ({ id: 'polycab-' + code.toLowerCase(), name: `Polycab ${kw} kW on-grid (PSIS-${code})`, kw, maxV: 550, startV: 50, maxA: 20, maxDcPct: 150 });
export const INVERTERS: Inverter[] = [psis('1K0', 1), psis('2K0', 2), psis('3K0', 3), psis('3K6', 3.6), psis('4K0', 4)];

export function generation(kwp: number, city: City, cond: Cond) {
  const months = CITIES[city].months.map((m) => m * CONDITIONS[cond].f * kwp);
  const year = months.reduce((a, b) => a + b, 0);
  return { months, year, month: year / 12, day: year / 365, best: Math.max(...months), worst: Math.min(...months) };
}

/** PM Surya Ghar central subsidy for a home: ₹30,000/kW for the first 2 kW, ₹18,000 for the 3rd, nothing above 3 kW. */
export function subsidy(kwp: number) {
  const k = Math.min(Math.max(kwp, 0), 3);
  return Math.round(30000 * Math.min(k, 2) + 18000 * Math.max(0, k - 2));
}

export function panelsFor(needKwp: number, p: Panel) {
  return Math.max(1, Math.ceil(needKwp / (p.w / 1000) - 0.05));
}

// Cold winter mornings push Voc up (about 0.25% per degree below 25°C), so 6% is added.
export const COLD = 1.06;
// A hot roof pulls Vmp down, so 12% is taken off for the start-voltage check.
export const HOT = 0.88;

export type Check = { level: 'ok' | 'warn' | 'bad'; text: string };
export function checkSystem(p: Panel, n: number, inv: Inverter) {
  const kwp = (p.w * n) / 1000;
  const vocCold = n * p.voc * COLD;
  const vmpHot = n * p.vmp * HOT;
  const ratio = kwp / inv.kw;
  const maxSeries = Math.floor(inv.maxV / (p.voc * COLD));
  const checks: Check[] = [];
  if (ratio > inv.maxDcPct / 100) checks.push({ level: 'bad', text: `Panel ${kwp.toFixed(2)} kW hai, ye inverter max ${(inv.kw * inv.maxDcPct / 100).toFixed(1)} kW panel leta hai. Bada inverter lo ya panel kam karo.` });
  else if (ratio > 1.3) checks.push({ level: 'warn', text: `Panel inverter se ${Math.round((ratio - 1) * 100)}% zyada hai. Chalega, par dopahar me thode units kat jayenge.` });
  else if (ratio < 0.7) checks.push({ level: 'warn', text: `Inverter zaroorat se bada hai (${kwp.toFixed(2)} kW panel, ${inv.kw} kW inverter). Chota inverter sasta padega.` });
  else checks.push({ level: 'ok', text: `Size sahi hai: ${kwp.toFixed(2)} kW panel pe ${inv.kw} kW inverter.` });
  if (vocCold > inv.maxV) checks.push({ level: 'bad', text: `Voltage zyada: ${n} panel ek string me sardi ki subah ~${Math.round(vocCold)} V honge, inverter ki limit ${inv.maxV} V hai. Inverter jal sakta hai. Ek string me max ${maxSeries} panel.` });
  else checks.push({ level: 'ok', text: `Voltage safe: ek string me ~${Math.round(vocCold)} V (sardi me), limit ${inv.maxV} V. Is inverter pe ek string me max ${maxSeries} panel.` });
  if (vmpHot < inv.startV) checks.push({ level: 'bad', text: `Voltage kam: garmi me string ~${Math.round(vmpHot)} V, inverter ${inv.startV} V pe start hota hai. Panel badhao ya dusra inverter lo.` });
  else checks.push({ level: 'ok', text: `Inverter start ho jayega: garmi me ~${Math.round(vmpHot)} V, start ${inv.startV} V.` });
  if (p.imp > inv.maxA) checks.push({ level: 'bad', text: `Current zyada: panel ${p.imp} A, inverter input limit ${inv.maxA} A.` });
  else checks.push({ level: 'ok', text: `Current theek hai: panel ${p.imp} A, limit ${inv.maxA} A.` });
  return { kwp, vocCold, vmpHot, ratio, maxSeries, checks, bad: checks.some((c) => c.level === 'bad') };
}

/** Smallest inverter that is safe for this string and is at least ~90% of the panel kWp. */
export function pickInverter(p: Panel, n: number, list: Inverter[]) {
  const safe = list.filter((i) => !checkSystem(p, n, i).bad).sort((a, b) => a.kw - b.kw);
  const kwp = (p.w * n) / 1000;
  return safe.find((i) => i.kw >= kwp * 0.9) ?? safe[safe.length - 1] ?? null;
}
