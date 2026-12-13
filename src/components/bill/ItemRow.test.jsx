import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import BillForm from "./BillForm";

afterEach(() => {
  cleanup();
  localStorage.clear();
});

// pick "Roller" (rate 500) in row 1 with the keyboard
async function pickRoller(user) {
  localStorage.setItem("billmaster.preview.items", JSON.stringify([
    { id: "a", name: "Roller", rate: 500, per: "PC" },
  ]));
  render(<BillForm onBillChange={vi.fn()} />);
  await user.type(screen.getByLabelText("Item name 1"), "Roller");
  await screen.findByRole("option", { name: "Roller" });
  await user.keyboard("{ArrowDown}{Enter}");
}

describe("item rows", () => {
  it("opens with the cursor on the ledger name", () => {
    render(<BillForm onBillChange={vi.fn()} />);
    expect(document.activeElement).toBe(screen.getByLabelText("Ledger name"));
  });

  it("keeps the new rate after altering the item, even after enter on the name", async () => {
    const user = userEvent.setup();
    await pickRoller(user);
    await user.type(screen.getByLabelText("Quantity for item 1"), "2");

    screen.getByLabelText("Item name 1").focus();
    await user.keyboard("{Alt>}{Enter}{/Alt}");
    const rate = screen.getByLabelText("Rate");
    await user.clear(rate);
    await user.type(rate, "525{Enter}{Enter}");
    await waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Item name 1")));
    expect(screen.getByLabelText("Rate for item 1").value).toBe("525");

    await user.keyboard("{Enter}");
    expect(screen.getByLabelText("Rate for item 1").value).toBe("525");
    expect(screen.getAllByText("₹1,050.00").length).toBeGreaterThan(0);
  });

  it("esc on the item name empties the whole row", async () => {
    const user = userEvent.setup();
    await pickRoller(user);
    await user.type(screen.getByLabelText("Quantity for item 1"), "3");

    screen.getByLabelText("Item name 1").focus();
    await user.keyboard("{Escape}");
    ["Item name 1", "Quantity for item 1", "Rate for item 1", "Per for item 1"].forEach((label) => {
      expect(screen.getByLabelText(label).value).toBe("");
    });
  });
});
