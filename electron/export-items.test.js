import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import * as XLSX from "xlsx";
import { afterEach, describe, expect, it, vi } from "vitest";

const { showSaveDialog } = vi.hoisted(() => ({ showSaveDialog: vi.fn() }));
vi.mock("electron", () => ({ dialog: { showSaveDialog } }));

import { exportItems } from "./export-items.js";

const items = [{ id: 1, name: "Toner 12A", rate: 450, per: "pc" }];
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "items-export-"));

afterEach(() => showSaveDialog.mockReset());

describe("exportItems", () => {
  it("saves the items to the file the user picks", async () => {
    const filePath = path.join(folder, "items.xlsx");
    showSaveDialog.mockResolvedValue({ canceled: false, filePath });

    expect(await exportItems(items)).toEqual({ saved: true, filePath, count: 1 });
    const sheet = XLSX.read(fs.readFileSync(filePath)).Sheets.Items;
    expect(XLSX.utils.sheet_to_json(sheet, { header: 1 })).toEqual([["Item", "Rate", "Per"], ["Toner 12A", 450, "pc"]]);
    expect(showSaveDialog.mock.calls[0][0].defaultPath).toMatch(/ items \d{4}-\d{2}-\d{2}\.xlsx$/);
  });

  it("writes nothing when the save box is cancelled", async () => {
    showSaveDialog.mockResolvedValue({ canceled: true });
    expect(await exportItems(items)).toEqual({ saved: false });
  });
});
