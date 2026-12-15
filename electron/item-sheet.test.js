import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import { extractItems } from "../src/utils/itemImport.js";
import { itemSheetRows, itemWorkbook } from "./item-sheet.js";

const items = [
  { id: 1, name: "Toner 12A", rate: 450, per: "pc" },
  { id: 2, name: "Drum unit", rate: 0, per: "" },
];

describe("item export", () => {
  it("writes the same Item | Rate | Per columns the import reads", () => {
    expect(itemSheetRows(items)).toEqual([
      ["Item", "Rate", "Per"],
      ["Toner 12A", 450, "pc"],
      ["Drum unit", "", ""],
    ]);
  });

  it("gives a file that imports back to the same items", () => {
    const file = XLSX.write(itemWorkbook(items), { type: "buffer", bookType: "xlsx" });
    const book = XLSX.read(file);
    const rows = book.SheetNames.map((name) => (
      XLSX.utils.sheet_to_json(book.Sheets[name], { header: 1, raw: false, defval: "" })
    ));

    expect(extractItems(rows)).toEqual([
      { name: "Toner 12A", rate: 450, per: "pc" },
      { name: "Drum unit", rate: null, per: "" },
    ]);
  });
});
