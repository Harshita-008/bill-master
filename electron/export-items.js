import fs from "node:fs";
import { dialog } from "electron";
import * as XLSX from "xlsx";
import { loadCustomer } from "./customer.js";
import { itemWorkbook } from "./item-sheet.js";

// save all items as an excel file wherever the user picks
export async function exportItems(items) {
  const today = new Date().toISOString().slice(0, 10);
  const { canceled, filePath } = await dialog.showSaveDialog({
    title: "Export items",
    defaultPath: `${loadCustomer().appName} items ${today}.xlsx`,
    filters: [{ name: "Excel", extensions: ["xlsx"] }],
  });
  if (canceled || !filePath) return { saved: false };

  fs.writeFileSync(filePath, XLSX.write(itemWorkbook(items), { type: "buffer", bookType: "xlsx" }));
  return { saved: true, filePath, count: items.length };
}
