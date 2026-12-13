import { useEffect, useRef, useState } from "react";
import useBillForm from "../../hooks/useBillForm";
import ItemsSection from "./ItemsSection";
import ChargesSection from "./ChargesSection";
import LedgerAutocomplete from "./LedgerAutocomplete";
import LedgerDialog from "./LedgerDialog";
import AdjustmentField from "./AdjustmentField";
import { hasFeature } from "../../config/customer";
import { api } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";
import { focusAtStart, prepareOverwriteOnType } from "../../utils/focus";

export default function BillForm({
  initialBill,
  onBillChange,
  onDraftChange = () => {},
  printButtonRef: providedPrintButtonRef,
  lastChargeInputRef: providedLastChargeInputRef,
  suggestionHost,
  children,
}) {
  const form = useBillForm(initialBill);
  const [dialogContext, setDialogContext] = useState(null);
  const ledgerInputRef = useRef(null);
  const firstItemInputRef = useRef(null);
  const lastItemInputRef = useRef(null);
  const firstChargeInputRef = useRef(null);
  const lastChargeInputRef = useRef(null);
  const fallbackPrintButtonRef = useRef(null);
  const fallbackLastBoxRef = useRef(null);
  const ownPreviousAmountRef = useRef(null);
  const printButtonRef = providedPrintButtonRef || fallbackPrintButtonRef;
  const showReceived = hasFeature("amountReceived");
  // backspace on print comes back to the last box: amount received, or previous amount when it is off
  const lastBoxRef = providedLastChargeInputRef || fallbackLastBoxRef;
  const previousAmountInputRef = showReceived ? ownPreviousAmountRef : lastBoxRef;
  const amountReceivedInputRef = lastBoxRef;

  // open with the cursor on the ledger name, even after printing
  useEffect(() => {
    api.focusApp();
    focusAtStart(ledgerInputRef.current);
  }, []);

  useEffect(() => {
    onBillChange(form.preparedBill);
    onDraftChange(form.bill);
  }, [form.bill, form.preparedBill, onBillChange, onDraftChange]);

  useEffect(() => {
    const openMasterDialog = (event) => {
      if (event.altKey && event.key.toLocaleLowerCase() === "c") {
        const input = document.activeElement;
        const type = input?.dataset?.nameContext;
        if (type !== "ledger" && type !== "item") return;
        event.preventDefault();
        if (type === "item") form.updateItem(input.dataset.itemKey, "itemName", "");
        else form.setCompanyName("");
        setDialogContext({
          type,
          itemKey: input.dataset.itemKey,
          initialName: "",
          input,
        });
      }
    };
    window.addEventListener("keydown", openMasterDialog);
    return () => window.removeEventListener("keydown", openMasterDialog);
  }, [form]);

  const closeMasterDialog = (returnInput = dialogContext?.input) => {
    setDialogContext(null);
    setTimeout(() => focusAtStart(returnInput), 0);
  };

  // alt + c item: the new item goes straight into the row it was made from, then on to quantity
  const putNewItemInRow = (item) => {
    const { itemKey, input } = dialogContext;
    form.updateItem(itemKey, "itemName", item.name);
    form.updateItem(itemKey, "rate", Number(item.rate) ? String(item.rate) : "");
    form.updateItem(itemKey, "per", item.per || "");
    closeMasterDialog(input.closest(".bill-row")?.querySelector('[aria-label^="Quantity for item"]') || input);
  };

  return (
    <>
      <div className="editor-card" onKeyDownCapture={prepareOverwriteOnType}>
        <section className="company-field">
          <label htmlFor="ledgerName">Ledger name</label>
          <LedgerAutocomplete
            inputRef={ledgerInputRef}
            value={form.bill.companyName}
            onChange={form.setCompanyName}
            onEnter={() => focusAtStart(firstItemInputRef.current)}
            suggestionHost={suggestionHost}
          />
        </section>
        <div className="voucher-body">
          <ItemsSection
            items={form.bill.items}
            total={form.preparedBill.itemsTotal}
            onUpdate={form.updateItem}
            onAdd={form.addItem}
            onRemove={form.removeItem}
            previousInputRef={ledgerInputRef}
            firstInputRef={firstItemInputRef}
            firstChargeInputRef={firstChargeInputRef}
            lastInputRef={lastItemInputRef}
            suggestionHost={suggestionHost}
          />
          <ChargesSection
            charges={form.bill.charges}
            total={form.preparedBill.chargesTotal}
            onUpdate={form.updateCharge}
            onAdd={form.addCharge}
            onRemove={form.removeCharge}
            firstInputRef={firstChargeInputRef}
            previousInputRef={lastItemInputRef}
            lastInputRef={lastChargeInputRef}
            printButtonRef={previousAmountInputRef}
          />
          <AdjustmentField
            id="previousAmount"
            label="Previous amount"
            value={form.bill.previousAmount}
            onChange={form.setPreviousAmount}
            inputRef={previousAmountInputRef}
            previousInputRef={lastChargeInputRef}
            nextRef={showReceived ? amountReceivedInputRef : printButtonRef}
          />
          {showReceived && (
            <AdjustmentField
              id="amountReceived"
              label="Amount received"
              value={form.bill.amountReceived}
              onChange={form.setAmountReceived}
              inputRef={amountReceivedInputRef}
              previousInputRef={previousAmountInputRef}
              nextRef={printButtonRef}
            />
          )}
        </div>
        <div className="grand-total">
          <div><span>Amount payable</span><small>Positive amounts add · Negative amounts subtract</small></div>
          <strong>{formatCurrency(form.preparedBill.grandTotal)}</strong>
        </div>
        {children}
      </div>
      {dialogContext && (
        <LedgerDialog
          open
          type={dialogContext.type}
          initialName={dialogContext.initialName}
          onClose={() => closeMasterDialog()}
          onSaved={(name, record) => {
            if (dialogContext.type === "item" && record) putNewItemInRow(record);
            else closeMasterDialog();
          }}
        />
      )}
    </>
  );
}
