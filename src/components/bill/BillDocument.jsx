import { formatAmount, formatDateOnly } from "../../utils/formatters";
import { createBillRows } from "../../utils/billPagination";
import { billLayout } from "../../config/billLayout";
import { ChargeCells, ItemCells } from "./BillCells";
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
  layout = billLayout,
}) {
  const { columns } = layout;
  const span = columns.length;

  return (
    <article
      ref={documentRef}
      className={`bill-document page-${pageSize.toLowerCase()}${layout.lines ? " lined-bill" : ""}`}
      style={{ "--preview-scale": previewScale }}
      aria-label={pageNumber ? `Bill page ${pageNumber} of ${pageCount}` : undefined}
    >
      {showHeader && layout.title && <p className="bill-title"><span>{layout.title}</span></p>}
      {showHeader && (
        <header className="simple-document-header">
          <h1>{bill.companyName}</h1>
          <time>{formatDateOnly(bill.createdAt || new Date().toISOString())}</time>
        </header>
      )}
      <table className="simple-document-table">
        <colgroup>
          {columns.map((column) => <col key={column.key} className={column.className} />)}
        </colgroup>
        <thead>
          <tr>
            {columns.map((column) => <th key={column.key}>{column.label}</th>)}
          </tr>
        </thead>
        <tbody>
          {broughtForward !== null && <TotalRow label="Brought forward" amount={broughtForward} span={span} />}
          {rows.map((row) => {
            if (row.kind === "item") {
              return (
                <tr key={row.key} data-bill-row data-row-key={row.key}>
                  <ItemCells columns={columns} row={row} onToggleDelivered={onToggleDelivered} />
                </tr>
              );
            }
            if (row.kind === "charge") {
              return (
                <tr key={row.key} data-bill-row data-row-key={row.key}>
                  <ChargeCells columns={columns} charge={row.value} />
                </tr>
              );
            }
            if (row.kind === "adjustment") {
              return (
                <tr key={row.key} data-bill-row data-row-key={row.key} className="adjustment-document-row">
                  {/* lined bills give the label the whole row so it stays inside its box */}
                  {!layout.lines && <td colSpan={span - 2} />}
                  <td colSpan={layout.lines ? span - 1 : undefined} className="invoice-adjustment-label">
                    {row.label}
                  </td>
                  <td className="invoice-adjustment-value">{formatAmount(row.value)}</td>
                </tr>
              );
            }
            return null;
          })}
        </tbody>
        {showFooter && (
          <tfoot>
            <TotalRow label="Total" amount={bill.grandTotal} span={span} />
            {layout.note && (
              <tr className="bill-note-row">
                <td colSpan={span}>{layout.note}</td>
              </tr>
            )}
          </tfoot>
        )}
        {!showFooter && carriedForward !== null && (
          <tfoot><TotalRow label="Carried forward" amount={carriedForward} span={span} /></tfoot>
        )}
      </table>
    </article>
  );
}
