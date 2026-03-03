import type { SiteSettings } from "@/types";

type Hsl = { h: number; s: number; l: number };

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

export function hexToHsl(hex: string): Hsl | null {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex.trim());
  if (!result) return null;

  let r = parseInt(result[1], 16) / 255;
  let g = parseInt(result[2], 16) / 255;
  let b = parseInt(result[3], 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;

  let h = 0;
  let s = 0;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function setHslVar(root: HTMLElement, name: string, hsl: Hsl) {
  root.style.setProperty(name, `${hsl.h} ${hsl.s}% ${hsl.l}%`);
}

/**
 * Applies brand colors (accent + background) based on Settings.
 * This is intentionally "API-ready": settings are the single source of truth.
 */
export function applyBrandingToRoot(settings: Pick<SiteSettings, "primaryColor" | "secondaryColor">) {
  const root = document.documentElement;

  const primary = hexToHsl(settings.primaryColor);
  if (primary) {
    root.style.setProperty("--primary-h", String(primary.h));
    root.style.setProperty("--primary-s", `${primary.s}%`);
    root.style.setProperty("--primary-l", `${primary.l}%`);

    // Derived tints (same hue/sat, adjusted lightness)
    const light = { ...primary, l: clamp(primary.l + 10, 0, 100) };
    const dark = { ...primary, l: clamp(primary.l - 10, 0, 100) };
    const muted = { ...primary, s: clamp(Math.round(primary.s * 0.33), 0, 100) };
    setHslVar(root, "--primary-light", light);
    setHslVar(root, "--primary-dark", dark);
    setHslVar(root, "--primary-muted", muted);
  }

  const bg = hexToHsl(settings.secondaryColor);
  if (bg) {
    // Background + dark scale derived from the chosen base
    setHslVar(root, "--background", bg);
    setHslVar(root, "--dark-900", bg);
    setHslVar(root, "--dark-800", { ...bg, l: clamp(bg.l + 3, 0, 100) });
    setHslVar(root, "--dark-700", { ...bg, l: clamp(bg.l + 6, 0, 100) });
    setHslVar(root, "--dark-600", { ...bg, l: clamp(bg.l + 9, 0, 100) });
    setHslVar(root, "--dark-500", { ...bg, l: clamp(bg.l + 14, 0, 100) });
    setHslVar(root, "--dark-400", { ...bg, l: clamp(bg.l + 21, 0, 100) });

    // Keep semantic tokens consistent with the dark scale
    setHslVar(root, "--card", { ...bg, l: clamp(bg.l + 3, 0, 100) });
    setHslVar(root, "--popover", { ...bg, l: clamp(bg.l + 3, 0, 100) });
    setHslVar(root, "--secondary", { ...bg, l: clamp(bg.l + 9, 0, 100) });
    setHslVar(root, "--muted", { ...bg, l: clamp(bg.l + 9, 0, 100) });
    setHslVar(root, "--border", { ...bg, l: clamp(bg.l + 11, 0, 100) });
    setHslVar(root, "--input", { ...bg, l: clamp(bg.l + 11, 0, 100) });
  }
}
