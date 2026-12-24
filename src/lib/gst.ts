// GST rates in force from 1 November 2026. Combined rate: CGST + SGST, or IGST.
// Goods: Notification 9/2025-Central Tax (Rate), as amended by 19/2025 (28% schedule removed from 1 Feb 2026) and 2/2026.
// Bricks and tiles: 14/2025 (12% with input tax credit) and 2/2022 (6% without it).
export const GST_MAIN: [number, string][] = [
  [5, 'essentials'],
  [18, 'standard'],
  [40, 'luxury, tobacco'],
];
export const GST_SPECIAL: [number, string][] = [
  [0.25, 'rough diamonds'],
  [1.5, 'cut diamonds'],
  [3, 'gold, silver'],
  [6, 'bricks, no ITC'],
  [12, 'bricks, with ITC'],
];
const ALL = [...GST_MAIN, ...GST_SPECIAL];

const option = ([r, what]: [number, string], sel: number) =>
  `<option value="${r}"${r === sel ? ' selected' : ''}>${r}% (${what})</option>`;

/** <option>s for a GST rate picker. A rate that is no longer offered (from a saved bill) stays visible, marked as old. */
export function gstOptions(sel: number, nil = false): string {
  const known = ALL.some(([r]) => r === sel) || (nil && sel === 0);
  return (nil ? `<option value="0"${sel === 0 ? ' selected' : ''}>0% (nil, exempt)</option>` : '')
    + (known ? '' : `<option value="${sel}" selected>${sel}% (old rate)</option>`)
    + `<optgroup label="Main rates">${GST_MAIN.map((o) => option(o, sel)).join('')}</optgroup>`
    + `<optgroup label="Special rates">${GST_SPECIAL.map((o) => option(o, sel)).join('')}</optgroup>`;
}
