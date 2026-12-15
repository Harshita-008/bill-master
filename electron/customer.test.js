import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { devPort, loadCustomer } from "./customer.js";
import { BASE_COLUMNS, BILL_COLUMNS } from "../src/components/bill/billColumns.js";

const build = JSON.parse(fs.readFileSync("package.json", "utf8")).build;

describe("customers", () => {
  it("keeps base exactly like the main BillMaster app", () => {
    const base = loadCustomer("base");
    expect(base.appName).toBe(build.productName);
    expect(base.appId).toBe(build.appId);
    expect(base.icon).toBe(build.win.icon);
    expect(base.dataFolder).toBe("BillMaster");
    expect(Object.values(base.features).every(Boolean)).toBe(true);
  });

  it("gives every shop its own app id and data folder", () => {
    const shops = fs.readdirSync("customers", { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => loadCustomer(entry.name));
    const ids = shops.map((shop) => shop.appId);
    const folders = shops.map((shop) => shop.dataFolder);
    const ports = shops.map((shop) => devPort(shop));

    shops.forEach((shop) => {
      expect(shop.appName).toBeTruthy();
      expect(fs.existsSync(shop.icon)).toBe(true);
    });
    expect(new Set(ids).size).toBe(shops.length);
    expect(new Set(folders).size).toBe(shops.length);
    expect(new Set(ports).size).toBe(shops.length);
  });

  it("only uses bill columns the app knows, with one name and one amount column", () => {
    fs.readdirSync("customers", { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => loadCustomer(entry.name).bill?.columns ?? BASE_COLUMNS)
      .forEach((columns) => {
        columns.forEach((key) => expect(BILL_COLUMNS[key]).toBeTruthy());
        expect(columns.filter((key) => BILL_COLUMNS[key].isName)).toHaveLength(1);
        expect(columns.at(-1)).toBe("amount");
      });
  });

  it("stops with a clear message for a shop that has no folder", () => {
    expect(() => loadCustomer("no-such-shop")).toThrow('No customer folder called "no-such-shop".');
  });
});

describe("shop data stays private", () => {
  const mainSource = fs.readFileSync("electron/main.js", "utf8");
  const buildScript = fs.readFileSync("scripts/build-customer.mjs", "utf8");

  it("never packs a database into an installer", () => {
    // only these go in, the databases sit in the project folder and stay out
    expect(build.files).toEqual(["dist/**/*", "electron/**/*", "build/icon.ico", "package.json"]);
    expect(buildScript).not.toContain(".db");
  });

  it("brings over old data only for the base app", () => {
    expect(mainSource).toContain('customerName() === "base" && !hasAnyDatabase(dataFolder)');
  });

  it("installs every shop in its own program folder", () => {
    expect(buildScript).toContain('name === "base" ? pkg.name : name');
    expect(buildScript).toContain("extraMetadata: { name: packageName");
  });
});
