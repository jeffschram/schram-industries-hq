export const COMPANY_ACCENT_PALETTE = [
  "#dcf2b0",
  "#c2eabd",
  "#c0babc",
  "#c7ac92",
  "#ca8067",
  "#cd533b",
  "#4d94d1",
  "#5d9ed5",
] as const;

function hashString(input: string) {
  let hash = 0;
  for (let i = 0; i < input.length; i++) {
    hash = (hash << 5) - hash + input.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getCompanyAccent(companyId: string, customAccentColor?: string) {
  if (customAccentColor) {
    return customAccentColor;
  }
  const index = hashString(companyId) % COMPANY_ACCENT_PALETTE.length;
  return COMPANY_ACCENT_PALETTE[index];
}

export function getReadableTextColor(hexColor: string) {
  const hex = hexColor.replace("#", "");
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  return luminance > 0.62 ? "#111111" : "#f5f5f5";
}
