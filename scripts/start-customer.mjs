import { spawn } from "node:child_process";
import process from "node:process";
import { devPort, loadCustomer } from "../electron/customer.js";

// npm run shop -- <customer>, opens that shop locally
const name = process.argv[2] || "base";
const customer = loadCustomer(name);
const url = `http://localhost:${devPort(customer)}`;

console.log(`Opening ${customer.appName} (${name}) on ${url}`);
spawn(`concurrently "vite" "wait-on ${url} && electron electron/main.js"`, {
  stdio: "inherit",
  shell: true,
  env: { ...process.env, BILLMASTER_CUSTOMER: name },
}).on("exit", (code) => process.exit(code ?? 0));
