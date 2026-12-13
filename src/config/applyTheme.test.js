import { afterEach, describe, expect, it } from "vitest";
import { applyTheme, readableText, themeCss } from "./applyTheme";
import customer from "./customer";

afterEach(() => {
  document.getElementById("shop-theme")?.remove();
});

describe("shop theme", () => {
  it("leaves the base look alone", () => {
    expect(customer.theme).toBeUndefined();
    expect(themeCss(customer.theme)).toBe("");
    applyTheme(customer.theme);
    expect(document.getElementById("shop-theme")).toBeNull();
  });

  it("puts a shop's accent and page colours on top of the base", () => {
    applyTheme({ accent: "#2e7d32", page: "#1b2a1f" });
    const css = document.getElementById("shop-theme").textContent;
    expect(css).toContain("--accent: #2e7d32;");
    expect(css).toContain("--bg: #1b2a1f;");
    expect(css).toContain(':root[data-theme="light"]');
  });

  it("uses a shop's exact colours over the made ones", () => {
    const css = themeCss({ accent: "#c2287a", colors: { "accent-strong": "#8e1557", surface: "#f8f3fa" } });
    expect(css.indexOf("--accent-strong: #8e1557;")).toBeGreaterThan(css.indexOf("--accent-strong: color-mix"));
    expect(css).toContain("--surface: #f8f3fa;");
  });

  it("keeps text readable on the accent colour", () => {
    expect(readableText("#ffb000")).toBe("#12262c");
    expect(readableText("#1b5e20")).toBe("#ffffff");
  });
});
