import * as XLSX from "xlsx";

// same Item | Rate | Per columns the import reads, so the file can be imported again
export function itemSheetRows(items) {
  return [
    ["Item", "Rate", "Per"],
    ...items.map((item) => [item.name, Number(item.rate) || "", item.per || ""]),
  ];
}

export function itemWorkbook(items) {
  const sheet = XLSX.utils.aoa_to_sheet(itemSheetRows(items));
  sheet["!cols"] = [{ wch: 40 }, { wch: 10 }, { wch: 10 }];
  const book = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(book, sheet, "Items");
  return book;
}
