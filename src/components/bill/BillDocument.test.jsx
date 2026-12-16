import React from "react";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import BillDocument from "./BillDocument";
import { billLayoutFor } from "../../config/billLayout";

afterEach(cleanup);

describe("BillDocument", () => {
  it("renders only the minimal invoice content with a date and Per column", () => {
    const { container } = render(React.createElement(BillDocument, {
      bill: {
        id: 44,
        companyName: "Acme Traders",
        createdAt: "2026-07-29T17:30:00.000Z",
        items: [{
          id: 1,
          itemName: "Cement",
          quantity: 2,
          per: "pkt",
          rate: 250,
          amount: 500,
        }],
        charges: [],
        previousAmount: -100,
        grandTotal: 400,
      },
    }));

    expect(screen.getByRole("heading", { name: "Acme Traders" })).toBeTruthy();
    expect(screen.getByText("29/07/2026")).toBeTruthy();
    expect(screen.getByText("Per")).toBeTruthy();
    expect(screen.getByText("pkt")).toBeTruthy();
    expect(screen.getAllByText("250.00").length).toBeGreaterThan(0);
    expect(screen.queryByText("₹250.00")).toBeNull();
    expect(screen.getByText("Total").className).toBe("invoice-total-label");
    expect(screen.getByText("Previous amount")).toBeTruthy();
    expect(screen.getByText("-100.00")).toBeTruthy();
    expect(container.querySelector(".invoice-total-value")?.textContent).toBe("400.00");
    expect(screen.queryByText(/invoice/i)).toBeNull();
    expect(screen.queryByText(/bill no/i)).toBeNull();
    expect(screen.queryByText(/thank you/i)).toBeNull();
    expect(screen.queryByRole("switch")).toBeNull();
  });

  it("omits the previous amount row when no adjustment was entered", () => {
    render(React.createElement(BillDocument, {
      bill: {
        companyName: "Acme Traders",
        items: [],
        charges: [],
        previousAmount: 0,
        grandTotal: 0,
      },
    }));

    expect(screen.queryByText("Previous amount")).toBeNull();
  });

  it("prints a positive previous amount without a negative sign", () => {
    const { container } = render(React.createElement(BillDocument, {
      bill: {
        companyName: "Acme Traders",
        items: [],
        charges: [],
        previousAmount: 100,
        grandTotal: 100,
      },
    }));

    expect(screen.getByText("Previous amount")).toBeTruthy();
    expect(container.querySelector(".invoice-adjustment-value")?.textContent).toBe("100.00");
    expect(screen.queryByText("-100.00")).toBeNull();
  });

  it("prints a delivered item highlighted, without the tick box", () => {
    const { container } = render(React.createElement(BillDocument, {
      bill: {
        companyName: "Acme",
        items: [
          { id: 1, itemName: "Toner", quantity: 1, rate: 500, per: "PC", amount: 500, delivered: true },
          { id: 2, itemName: "Drum", quantity: 1, rate: 300, per: "PC", amount: 300, delivered: false },
        ],
        charges: [],
        grandTotal: 800,
      },
    }));

    expect(container.querySelector(".delivered-mark")?.textContent).toBe("Toner");
    expect(container.querySelectorAll(".delivered-mark")).toHaveLength(1);
    expect(container.querySelector(".delivered-box")).toBeNull();
  });

  it("prints amount received below previous amount", () => {
    const { container } = render(React.createElement(BillDocument, {
      bill: {
        companyName: "Acme Traders",
        items: [],
        charges: [],
        previousAmount: 500,
        amountReceived: -200,
        grandTotal: 300,
      },
    }));

    const labels = [...container.querySelectorAll(".invoice-adjustment-label")].map((cell) => cell.textContent);
    expect(labels).toEqual(["Previous amount", "Amount received"]);
    expect(screen.getByText("-200.00")).toBeTruthy();
  });

  it("shows brought forward at the top and carried forward at the bottom of a middle page", () => {
    const { container } = render(React.createElement(BillDocument, {
      bill: { companyName: "Acme", items: [], charges: [], grandTotal: 900 },
      rows: [{ kind: "item", key: "a", value: { itemName: "Pen", quantity: 1, per: "pc", rate: 50, amount: 50 } }],
      showHeader: false,
      showFooter: false,
      broughtForward: 300,
      carriedForward: 350,
    }));

    const lines = [...container.querySelectorAll("tr")].map((row) => row.textContent);
    expect(lines[1]).toBe("Brought forward300.00");
    expect(lines.at(-1)).toBe("Carried forward350.00");
    expect(screen.queryByText("Total")).toBeNull();
  });

  it("keeps the base columns with no title or note", () => {
    const { container } = render(React.createElement(BillDocument, {
      bill: { companyName: "Acme", items: [], charges: [], grandTotal: 0 },
      layout: billLayoutFor(),
    }));

    const heads = [...container.querySelectorAll("th")].map((cell) => cell.textContent);
    expect(heads).toEqual(["Qty", "Per", "Items", "Rate", "Amount"]);
    expect(container.querySelector(".bill-title")).toBeNull();
    expect(container.querySelector(".bill-note-row")).toBeNull();
    expect(container.querySelector(".lined-bill")).toBeNull();
  });

  describe("a shop bill with its own layout", () => {
    const layout = billLayoutFor({
      title: "ESTIMATE",
      note: "GST EXTRA AS APPLICABLE",
      columns: ["slNo", "particulars", "qtyPer", "rate", "amount"],
      lines: true,
    });

    it("draws box lines when the shop asks for them", () => {
      const { container } = render(React.createElement(BillDocument, { bill, layout }));
      expect(container.querySelector("article").classList.contains("lined-bill")).toBe(true);
    });

    it("gives the previous amount label the whole row on a lined bill", () => {
      const { container } = render(React.createElement(BillDocument, {
        bill: { ...bill, previousAmount: 500 },
        layout,
      }));
      const cells = container.querySelectorAll(".adjustment-document-row td");
      expect(cells).toHaveLength(2);
      expect(cells[0].colSpan).toBe(4);
    });
    const bill = {
      companyName: "Acme",
      items: [
        { id: 1, itemName: "Toner", quantity: 2, per: "pcs", rate: 500, amount: 1000 },
        { id: 2, itemName: "Drum", quantity: 1, per: "", rate: 300, amount: 300 },
      ],
      charges: [{ name: "Freight", amount: 50 }],
      grandTotal: 1350,
    };

    it("shows Sl no., Particulars, Qty, Rate and Amount in that order", () => {
      const { container } = render(React.createElement(BillDocument, { bill, layout }));

      const heads = [...container.querySelectorAll("th")].map((cell) => cell.textContent);
      expect(heads).toEqual(["Sl no.", "Particulars", "Qty", "Rate", "Amount"]);
      const cells = (row) => [...row.querySelectorAll("td")].map((cell) => cell.textContent);
      const rows = container.querySelectorAll("tbody tr");
      expect(cells(rows[0])).toEqual(["1", "Toner", "2 pcs", "500.00", "1,000.00"]);
      expect(cells(rows[1])).toEqual(["2", "Drum", "1", "300.00", "300.00"]);
      expect(cells(rows[2])).toEqual(["", "Freight", "", "", "50.00"]);
    });

    it("prints ESTIMATE before the header and the GST note after the total", () => {
      const { container } = render(React.createElement(BillDocument, { bill, layout }));

      expect(container.querySelector("article").firstChild.textContent).toBe("ESTIMATE");
      const footLines = [...container.querySelectorAll("tfoot tr")].map((row) => row.textContent);
      expect(footLines).toEqual(["Total1,350.00", "GST EXTRA AS APPLICABLE"]);
    });

    it("keeps ESTIMATE on the first page and the note on the last page only", () => {
      const { container } = render(React.createElement(BillDocument, {
        bill,
        layout,
        showHeader: false,
        showFooter: false,
        carriedForward: 1000,
      }));

      expect(container.querySelector(".bill-title")).toBeNull();
      expect(container.querySelector(".bill-note-row")).toBeNull();
    });
  });
});
