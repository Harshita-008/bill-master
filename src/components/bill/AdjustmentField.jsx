import { clearOnEscape, moveBackAtStart } from "../../utils/focus";

// one amount below the charges, like previous amount or amount received (+ adds, - subtracts)
export default function AdjustmentField({ id, label, value, onChange, inputRef, previousInputRef, nextRef }) {
  return (
    <section className="previous-amount-section" aria-label={`${label} adjustment`}>
      <div className="bill-grid previous-amount-row">
        <label htmlFor={id}>
          <strong>{label}</strong>
        </label>
        <input
          id={id}
          ref={inputRef}
          type="text"
          inputMode="decimal"
          value={value}
          aria-label={label}
          onChange={(event) => {
            if (/^-?\d*\.?\d*$/.test(event.target.value)) onChange(event.target.value);
          }}
          onKeyDown={(event) => {
            if (clearOnEscape(event, () => onChange(""))) return;
            if (moveBackAtStart(event, previousInputRef.current)) return;
            if (event.key === "Enter") {
              event.preventDefault();
              nextRef.current?.focus();
            }
          }}
        />
      </div>
    </section>
  );
}
