import { formatAmount, formatAmountOrBlank } from "../../utils/formatters";
import DeliveredBox from "./DeliveredBox";

export function ItemCells({ columns, row, onToggleDelivered }) {
  const item = row.value;
  return columns.map((column) => {
    if (column.isName) {
      return (
        <td key={column.key} className="item-document-name-cell">
          <span className={item.delivered ? "delivered-mark" : undefined}>{item.itemName}</span>
        </td>
      );
    }
    if (column.isAmount) {
      return (
        <td key={column.key} className="item-amount-cell">
          {formatAmountOrBlank(item.amount)}
          {onToggleDelivered && <DeliveredBox item={item} onToggle={onToggleDelivered} />}
        </td>
      );
    }
    return <td key={column.key} className={column.cellClassName}>{column.text(item, row.number)}</td>;
  });
}

// a charge shows its name and amount, the other cells stay empty
export function ChargeCells({ columns, charge }) {
  return columns.map((column) => (
    <td key={column.key}>
      {column.isName && charge.name}
      {column.isAmount && formatAmount(charge.amount)}
    </td>
  ));
}
