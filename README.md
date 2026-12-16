# BillMaster

BillMaster is a modern offline billing and challan application for Windows. It
is built with Electron, React, Vite, and SQLite, and keeps business data on the
user's own computer.

## Features

- Create, save, edit, browse, delete, and reprint bills
- Ledger-based bill history with totals
- Item and ledger masters with keyboard-first search and editing
- Item rates, units, quantities, charges, and previous-amount adjustments
- Multi-sheet A6 and A4 bill printing with copy-count and guided front/back support
- Create, save, edit, browse, and print challans
- Import item names from every populated worksheet and column in Excel files
- Export all items to Excel in the same format, so the list can be edited and
  imported again
- Insights page (Alt+I on the home page) with bills and challans made per day,
  week, month, and year, average time per bill, days used, and total billed,
  exportable as a PDF report; bills keep counting even after they are deleted
- Delivered tick on saved bills: open a saved bill and tick the small box at the
  end of a row once that item is delivered. The item name gets highlighted like
  a highlighter pen. The tick is saved, and when you print the bill the ticked
  items come out with a grey mark so they show clearly on a black and white
  printer. The tick box itself is never printed.
- Light and dark themes
- One base app for many shops: each shop can get its own name, logo, colours,
  home page and bill layout, with all the billing features of the base app
- Fully offline operation after installation

## Requirements

- Windows 10 or Windows 11
- A current Node.js LTS release with npm
- Build Tools compatible with native Node modules when installing dependencies

## Install dependencies

```powershell
npm.cmd ci
```

## Run the desktop application locally

```powershell
npm.cmd start
```

Vite starts the frontend development server and Electron opens the desktop
window automatically.

## Verify the project

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
```

## Build the Windows installer

```powershell
npm.cmd run dist
```

The generated installer is written to `release/`. Build output and installers
are intentionally excluded from Git.

## Other shops

BillMaster is the base app. The same app can be made for other shops with
their own name, logo and colours, without changing the base. For example,
Fujylami has its own logo, plum colours and home page, and its bills print
ESTIMATE on top, GST EXTRA AS APPLICABLE at the end, and the columns Sl no.,
Particulars, Qty, Rate, Amount. Everything else works the same as BillMaster.

How it works:

- Every shop has a folder in `customers/`. `customers/base` is BillMaster.
- In that folder, `customer.json` has the shop's name, logo, icon, colours and
  bill layout.
- The app reads this file when it opens. All shops share the same code, so a
  fix in BillMaster reaches every shop.

To open or build a shop, use its folder name:

```powershell
# open Fujylami locally, it can stay open next to BillMaster
npm.cmd run shop -- fujylami

# build the Fujylami installer into release/fujylami/
npm.cmd run dist -- fujylami
```

Each shop is a separate app:

- It installs next to BillMaster and does not replace it.
- It keeps its data in its own folder.
- The installer never has any data from this laptop, so a new shop starts empty.
- An updated installer keeps the shop's old bills, items and challans.

To add a new shop, see [customers/README.md](customers/README.md).

## Local data

BillMaster keeps its data in four separate SQLite files, so one can be deleted
without touching the others:

| File | Holds |
| --- | --- |
| `billmaster-bills.db` | Bills, their item lines and charges |
| `billmaster-challans.db` | Challans |
| `billmaster-items.db` | Items with rate and per, and ledger names |
| `billmaster-insights.db` | The Insights counts of every bill and challan made |

The Insights counts have their own file, so they stay even when bills or
challans are deleted in the app, or their files are deleted.

During development the files live in the project directory. Packaged
installations keep them in the per-user `%APPDATA%\BillMaster` directory (or
the shop's own folder, like `%APPDATA%\Fujylami`), which
is kept when BillMaster is upgraded, reinstalled, or uninstalled. To clear one
part, close BillMaster and delete that file together with its `-wal` and `-shm`
files; an empty one is created on the next start.

Database files, spreadsheet imports, and SQLite WAL/SHM files are excluded by
`.gitignore` and must not be committed.

## Excel item import and export

BillMaster reads every worksheet in `.xlsx`, `.xls`, and `.csv` files. A sheet
with a header row such as `Item | Rate | Per` is read column by column: new
items are added, and a changed rate or per overrides the saved value. Blank
cells never clear saved values. Sheets without rate or per headers are read as
plain name lists. Imported spreadsheet files remain local and are not included
in the repository.

On the Items page, Export saves every item with its current rate and per into
an Excel file with the same `Item | Rate | Per` columns. The file can be
changed in Excel and imported again.

## Project structure

```text
electron/   Electron main process, printing, and SQLite access
src/        React application, components, hooks, pages, styles, and tests
public/     Browser-facing static assets
build/      Application icon assets used by electron-builder
customers/  One folder per shop with its name, logo, icon and colours
scripts/    Shop installer build and local maintenance scripts
```

## Planned improvements

- **Inventory:** keep a stock count for every item. Billed quantities are
  deducted automatically, restocked quantities are added by hand, and items
  running low are flagged so they can be reordered in time.
- **Reports:** monthly sales totals, the highest billed ledgers, and the most
  sold items, built from the bills already saved in the app.
- **Reliability on older laptops:** a time limit on the printer paper check
  that runs at startup, so a printer that is off or disconnected never slows
  the system down, and automatic updates so new versions install themselves.
- **A product for any shop:** BillMaster was first built for one shop, and
  using it every day showed the real problems small shops face with billing.
  The goal is a product where any shop can be onboarded, with one common base
  for billing, challans, item search, saved records, and printing, and each
  shop's own customisations on top. Name, logo, colours, home page and bill
  layout can already be set per shop; next is printer setup per shop.
- **Cloud backup:** a daily automatic backup of bills, challans, items, and
  stock to the cloud with one click restore, so records are safe if the laptop
  fails and can be checked from another device.
