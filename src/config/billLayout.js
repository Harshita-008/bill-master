import customer from "./customer";
import { BASE_COLUMNS, BILL_COLUMNS } from "../components/bill/billColumns";

// how a shop's bill looks on paper, base keeps the plain BillMaster bill
export function billLayoutFor(settings = {}) {
  return {
    title: settings.title || "",
    note: settings.note || "",
    lines: Boolean(settings.lines),
    columns: (settings.columns || BASE_COLUMNS).map((key) => ({ key, ...BILL_COLUMNS[key] })),
  };
}

export const billLayout = billLayoutFor(customer.bill);
