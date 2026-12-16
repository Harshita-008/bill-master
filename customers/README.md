# Customers

Every shop has its own folder here. The app code is the same for all shops,
only this folder is different.

- `base` is the main BillMaster app. Do not change it for other shops.
- `fujylami` is a shop with its own logo, colours and home page.

## Add a new shop

1. Copy the `base` folder and give it the shop's name, for example
   `sharma-traders`.
2. In its `customer.json`, change `appName`, `appId`, `dataFolder` and
   `devPort`. Each of these must be different for every shop.
3. Put the shop's `icon.ico` and logo in the same folder.
4. Open it with `npm.cmd run shop -- sharma-traders` and check it.

## customer.json

| Key | What it is |
| --- | --- |
| `appName` | Shop name on the window, shortcut and installer |
| `appId` | Unique id for Windows, a new one for every shop |
| `dataFolder` | Folder in AppData where the shop's data is kept |
| `icon` | The `.ico` file for the desktop shortcut |
| `devPort` | Port used when testing on this laptop (base uses 5173) |
| `features` | Turn parts of the app on (`true`) or off (`false`) |
| `homeTitle` | Big title on the home page (base shows "Estimate") |
| `wordmark` | Picture of the shop name in its own lettering, used in place of the text |
| `homeArt` | Picture on the right of the home page: `bill` or `branded` |
| `bill` | How the printed bill looks, see below |
| `theme` | Colours and logo, see below |

If a feature is not in the list, it stays on.

## Bill

The base has no `bill`, so it prints the normal BillMaster bill. A shop can
change it:

```json
"bill": {
  "title": "ESTIMATE",
  "note": "GST EXTRA AS APPLICABLE",
  "columns": ["slNo", "particulars", "qtyPer", "rate", "amount"],
  "lines": true
}
```

- `title` is printed in the middle at the top of the first page.
- `note` is printed in the middle under the total on the last page.
- `columns` are the bill columns in order. You can use `slNo`, `qty`,
  `qtyPer` (qty with its unit, like `2 pcs`), `per`, `items` or
  `particulars` (the item name), `rate` and `amount`. Keep `amount` last.
- `lines: true` draws box lines around every row and column, like a printed
  estimate book.

## Theme

The base has no theme, so it keeps the BillMaster look. A shop can add one:

```json
"theme": {
  "logo": "logo.png",
  "accent": "#2e7d32",
  "page": "#1b2a1f",
  "colors": { "header-bg": "#14201a" }
}
```

- `logo` is the small picture next to the shop name.
- `accent` is the main colour of buttons and highlights.
- `page` is the background colour.
- `colors` is for changing any other single colour, see `fujylami` for an
  example.

Printed bills stay black and white for every shop.

## A feature for only one shop

1. Write the feature behind a switch, for example `hasFeature("gstOnBill")`.
2. Set it to `true` in that shop's `customer.json` and `false` in the others.

## Run and build

```powershell
npm.cmd start                       # BillMaster
npm.cmd run shop -- sharma-traders  # a shop, can be open next to BillMaster

npm.cmd run dist                    # BillMaster installer in release/
npm.cmd run dist -- sharma-traders  # shop installer in release/sharma-traders/
```
