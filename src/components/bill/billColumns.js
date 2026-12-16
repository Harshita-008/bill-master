import { formatAmountOrBlank } from "../../utils/formatters";

// every column a bill can show, each shop picks the ones it wants and their order
export const BILL_COLUMNS = {
  slNo: { label: "Sl no.", className: "sl-column", cellClassName: "sl-cell", text: (item, number) => number },
  qty: { label: "Qty", className: "qty-column", text: (item) => item.quantity || "" },
  qtyPer: {
    label: "Qty",
    className: "qty-per-column",
    text: (item) => [item.quantity || "", item.per].filter(Boolean).join(" "),
  },
  per: { label: "Per", className: "per-column", text: (item) => item.per },
  items: { label: "Items", className: "items-column", isName: true },
  particulars: { label: "Particulars", className: "particulars-column", isName: true },
  rate: { label: "Rate", className: "rate-column", text: (item) => formatAmountOrBlank(item.rate) },
  amount: { label: "Amount", className: "amount-column", isAmount: true },
};

export const BASE_COLUMNS = ["qty", "per", "items", "rate", "amount"];
