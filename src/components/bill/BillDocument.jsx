import { formatAmount, formatAmountOrBlank, formatDateOnly } from "../../utils/formatters";
import { createBillRows } from "../../utils/billPagination";
import DeliveredBox from "./DeliveredBox";
import TotalRow from "./TotalRow";

export default function BillDocument({
  bill,
  pageSize = "A6",
  previewScale = 1,
  documentRef,
  rows = createBillRows(bill),
  showHeader = true,
  showFooter = true,
  pageNumber,
  pageCount,
  broughtForward = null,
  carriedForward = null,
  onToggleDelivered,
}) {
  return (
    <article
      ref={documentRef}
      className={`bill-document page-${pageSize.toLowerCase()}`}
      style={{ "--preview-scale": previewScale }}
      aria-label={pageNumber ? `Bill page ${pageNumber} of ${pageCount}` : undefined}
    >
      {showHeader && (
        <header className="simple-document-header">
          <h1>{bill.companyName}</h1>
          <time>{formatDateOnly(bill.createdAt || new Date().toISOString())}</time>
        </header>
      )}
      <table className="simple-document-table">
        <colgroup>
          <col className="qty-column" />
          <col className="per-column" />
          <col className="items-column" />
          <col className="rate-column" />
          <col className="amount-column" />
        </colgroup>
        <thead>
          <tr>
            <th>Qty</th>
            <th>Per</th>
            <th>Items</th>
            <th>Rate</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          {broughtForward !== null && <TotalRow label="Brought forward" amount={broughtForward} />}
          {rows.map((row) => {
            if (row.kind === "item") {
              const item = row.value;
              return (
                <tr key={row.key} data-bill-row data-row-key={row.key}>
                  <td>{item.quantity || ""}</td>
                  <td>{item.per}</td>
                  <td className="item-document-name-cell">
                    <span className={onToggleDelivered && item.delivered ? "delivered-mark" : undefined}>
                      {item.itemName}
                    </span>
                  </td>
                  <td>{formatAmountOrBlank(item.rate)}</td>
                  <td className="item-amount-cell">
                    {formatAmountOrBlank(item.amount)}
                    {onToggleDelivered && (
                      <DeliveredBox item={item} onToggle={onToggleDelivered} />
                    )}
                  </td>
                </tr>
              );
            }
            if (row.kind === "charge") {
              const charge = row.value;
              return (
                <tr key={row.key} data-bill-row data-row-key={row.key}>
                  <td />
                  <td />
                  <td>{charge.name}</td>
                  <td />
                  <td>{formatAmount(charge.amount)}</td>
                </tr>
              );
            }
            if (row.kind === "adjustment") {
              return (
                <tr key={row.key} data-bill-row data-row-key={row.key} className="adjustment-document-row">
                  <td colSpan="3" />
                  <td className="invoice-adjustment-label">{row.label}</td>
                  <td className="invoice-adjustment-value">{formatAmount(row.value)}</td>
                </tr>
              );
            }
            return null;
          })}
        </tbody>
        {showFooter && (
          <tfoot><TotalRow label="Total" amount={bill.grandTotal} /></tfoot>
        )}
        {!showFooter && carriedForward !== null && (
          <tfoot><TotalRow label="Carried forward" amount={carriedForward} /></tfoot>
        )}
      </table>
    </article>
  );
}
