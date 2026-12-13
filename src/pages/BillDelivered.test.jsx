import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, describe, expect, it } from "vitest";
import BillDetailPage from "./BillDetailPage";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const savedItems = () => JSON.parse(localStorage.getItem("billmaster.preview.bills"))[0].items;

function openSavedBill() {
  localStorage.setItem("billmaster.preview.bills", JSON.stringify([{
    id: 4,
    companyName: "Acme",
    items: [
      { id: "a", itemName: "Toner", quantity: 1, rate: 500, per: "PC", amount: 500 },
      { id: "b", itemName: "Drum", quantity: 2, rate: 300, per: "PC", amount: 600 },
    ],
    charges: [],
    grandTotal: 1100,
  }]));
  render(
    <MemoryRouter initialEntries={["/bills/4"]}>
      <Routes>
        <Route path="/bills/:id" element={<BillDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("delivered tick on a saved bill", () => {
  it("ticking a row highlights its item name and is saved", async () => {
    const user = userEvent.setup();
    openSavedBill();

    const tick = (await screen.findAllByLabelText("Delivered Toner"))[0];
    expect(document.querySelector(".delivered-mark")).toBeNull();

    await user.click(tick);
    expect(document.querySelector(".delivered-mark")?.textContent).toBe("Toner");
    expect(savedItems().map((item) => Boolean(item.delivered))).toEqual([true, false]);

    await user.click(screen.getAllByLabelText("Delivered Toner")[0]);
    expect(document.querySelector(".delivered-mark")).toBeNull();
    expect(savedItems()[0].delivered).toBe(false);
  });
});
