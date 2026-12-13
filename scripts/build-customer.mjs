import { execSync } from "node:child_process";
import fs from "node:fs";
import { build } from "electron-builder";
import { loadCustomer } from "../electron/customer.js";

// npm run dist -- <customer>, base when no name is given
const name = process.argv[2] || "base";
const customer = loadCustomer(name);
const pkg = JSON.parse(fs.readFileSync("package.json", "utf8"));
const base = pkg.build;

// install folder comes from the package name, so each shop needs its own
const packageName = name === "base" ? pkg.name : name;

console.log(`Building ${customer.appName} (${name})`);
execSync("npm run build", { stdio: "inherit", env: { ...process.env, BILLMASTER_CUSTOMER: name } });

await build({
  win: ["nsis"],
  config: {
    ...base,
    appId: customer.appId,
    productName: customer.appName,
    directories: { output: name === "base" ? "release" : `release/${name}` },
    files: [...base.files, `customers/${name}/customer.json`, customer.icon],
    extraMetadata: { name: packageName, customer: name },
    win: { ...base.win, icon: customer.icon },
    nsis: {
      ...base.nsis,
      installerIcon: customer.icon,
      uninstallerIcon: customer.icon,
      shortcutName: customer.appName,
    },
  },
});
