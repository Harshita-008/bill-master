// small tick at the end of a saved bill row, only for the shop
export default function DeliveredBox({ item, onToggle }) {
  return (
    <input
      type="checkbox"
      className="delivered-box no-print"
      checked={Boolean(item.delivered)}
      onChange={(event) => onToggle(item.id, event.target.checked)}
      aria-label={`Delivered ${item.itemName}`}
    />
  );
}
