import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

// which shop this copy is for: set by the build, or base while developing
export function customerName() {
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  return process.env.BILLMASTER_CUSTOMER || pkg.customer || "base";
}

export function loadCustomer(name = customerName()) {
  const file = path.join(root, "customers", name, "customer.json");
  if (!fs.existsSync(file)) throw new Error(`No customer folder called "${name}".`);
  return JSON.parse(fs.readFileSync(file, "utf8"));
}

// local test port, each shop has its own so two shops can be open together
export function devPort(customer = loadCustomer()) {
  return customer.devPort || 5173;
}
