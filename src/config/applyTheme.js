// dark text on a light colour, white text on a dark one
export function readableText(hex) {
  const value = parseInt(hex.replace("#", ""), 16);
  const red = value >> 16;
  const green = (value >> 8) & 255;
  const blue = value & 255;
  const lightness = (0.299 * red + 0.587 * green + 0.114 * blue) / 255;
  return lightness > 0.6 ? "#12262c" : "#ffffff";
}

// css for a shop's own colours, empty for the base so it keeps its look
export function themeCss(theme) {
  if (!theme) return "";
  const dark = [];
  const light = [];

  if (theme.accent) {
    const accent = theme.accent;
    dark.push(
      `--accent: ${accent};`,
      `--accent-strong: color-mix(in srgb, ${accent} 55%, black);`,
      `--accent-soft: color-mix(in srgb, ${accent} 18%, transparent);`,
      `--accent-ink: ${readableText(accent)};`,
      `--glow: color-mix(in srgb, ${accent} 30%, transparent);`,
      `--glow-soft: color-mix(in srgb, ${accent} 10%, transparent);`,
      // a dark accent is lightened so it still reads on the dark page
      `--page-accent: ${readableText(accent) === "#ffffff" ? `color-mix(in srgb, ${accent} 60%, white)` : accent};`,
    );
    light.push(`--page-accent: color-mix(in srgb, ${accent} 55%, black);`);
  }

  if (theme.page) {
    const page = theme.page;
    dark.push(
      `--bg: ${page};`,
      `--paper-bg: color-mix(in srgb, ${page} 80%, black);`,
      `--header-bg: color-mix(in srgb, ${page} 75%, black);`,
    );
    light.push(
      `--bg: color-mix(in srgb, ${page} 10%, white);`,
      `--paper-bg: color-mix(in srgb, ${page} 22%, white);`,
    );
  }

  // exact colours a shop picked, these win over the made ones
  Object.entries(theme.colors || {}).forEach(([name, value]) => dark.push(`--${name}: ${value};`));

  return `:root { ${dark.join(" ")} }\n:root[data-theme="light"] { ${light.join(" ")} }`;
}

// put the shop's colours and logo on the page when the app starts
export function applyTheme(theme, logo) {
  const css = themeCss(theme);
  if (css) {
    const style = document.createElement("style");
    style.id = "shop-theme";
    style.textContent = css;
    document.head.append(style);
  }
  if (theme?.logo) document.querySelector('link[rel="icon"]')?.setAttribute("href", logo);
}
