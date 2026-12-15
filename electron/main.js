import { app, BrowserWindow, ipcMain } from "electron";
import { bringToFront, createMainWindow } from "./main-window.js";
import path from "path";
import process from "node:process";
import { fileURLToPath } from "url";
import {
  DATABASE_FILE_NAME,
  getPersistentUserDataPath,
  migrateLegacyDatabase,
} from "./data-storage.js";
import { customerName, devPort, loadCustomer } from "./customer.js";
import { hasAnyDatabase } from "./db/files.js";
import { exportInsights } from "./export-insights.js";
import { exportItems } from "./export-items.js";
import { printPage } from "./print-job.js";
import { loadPrinterPapers, reloadPrinterPapers } from "./printer-paper.js";
import {
  addItems,
  addLedger,
  closeDatabase,
  deleteBill,
  deleteChallan,
  deleteItem,
  deleteItems,
  deleteLedger,
  deleteLedgers,
  getBill,
  getBills,
  getChallan,
  getChallans,
  getItems,
  getLedgers,
  importItems,
  initializeDatabase,
  listBillActivity,
  listChallanActivity,
  recordBillActivity,
  recordChallanActivity,
  saveBill,
  saveChallan,
  setItemDelivered,
  updateItem,
  updateItems,
  updateLedger,
} from "./database.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const isDev = !app.isPackaged;
const originalUserDataPath = app.getPath("userData");
if (!isDev) {
  app.setPath("userData", getPersistentUserDataPath(app.getPath("appData"), loadCustomer().dataFolder));
} else if (customerName() !== "base") {
  // own test profile, so a shop can stay open next to BillMaster
  app.setPath("userData", `${originalUserDataPath}-${customerName()}`);
}
let mainWindow = null;
let printerCache = [];
let printerLoadPromise = null;

function loadPrinters(sender, force = false) {
  if (!force && printerCache.length) return Promise.resolve(printerCache);
  if (!force && printerLoadPromise) return printerLoadPromise;
  printerLoadPromise = sender.getPrintersAsync()
    .then((printers) => {
      printerCache = printers;
      return printers;
    })
    .finally(() => { printerLoadPromise = null; });
  return printerLoadPromise;
}

function registerHandlers() {
  ipcMain.handle("bills:save", (_, bill) => saveBill(bill));
  ipcMain.handle("bills:list", () => getBills());
  ipcMain.handle("bills:get", (_, id) => getBill(id));
  ipcMain.handle("bills:delete", (_, id) => deleteBill(id));
  ipcMain.handle("bills:item-delivered", (_, itemId, delivered) => setItemDelivered(itemId, delivered));
  ipcMain.handle("items:list", (_, query, limit) => getItems(query, limit));
  ipcMain.handle("items:add", (_, names) => addItems(names));
  ipcMain.handle("items:import", (_, entries) => importItems(entries));
  ipcMain.handle("items:export", () => exportItems(getItems("", null)));
  ipcMain.handle("items:delete", (_, id) => deleteItem(id));
  ipcMain.handle("items:delete-many", (_, ids) => deleteItems(ids));
  ipcMain.handle("items:update", (_, id, details) => updateItem(id, details));
  ipcMain.handle("items:update-many", (_, entries) => updateItems(entries));
  ipcMain.handle("ledgers:list", (_, query) => getLedgers(query));
  ipcMain.handle("ledgers:add", (_, name) => addLedger(name));
  ipcMain.handle("ledgers:delete", (_, id) => deleteLedger(id));
  ipcMain.handle("ledgers:delete-many", (_, ids) => deleteLedgers(ids));
  ipcMain.handle("ledgers:update", (_, id, name) => updateLedger(id, name));
  ipcMain.handle("challans:save", (_, challan) => saveChallan(challan));
  ipcMain.handle("challans:list", () => getChallans());
  ipcMain.handle("challans:get", (_, id) => getChallan(id));
  ipcMain.handle("challans:delete", (_, id) => deleteChallan(id));
  ipcMain.handle("printers:list", (event, force) => {
    if (force) reloadPrinterPapers();
    return loadPrinters(event.sender, force);
  });
  ipcMain.handle("print", (event, options) => printPage(event.sender, options));
  ipcMain.handle("app:quit", () => app.quit());
  // the printer can take the keyboard away, so the editor asks for it back
  ipcMain.handle("app:focus", () => {
    if (mainWindow) bringToFront(mainWindow);
  });
  ipcMain.handle("activity:record", (_, kind, entry) => (
    kind === "challan" ? recordChallanActivity(entry) : recordBillActivity(entry)
  ));
  ipcMain.handle("activity:list", (_, kind) => (
    kind === "challan" ? listChallanActivity() : listBillActivity()
  ));
  ipcMain.handle("insights:export", (event) => exportInsights(event.sender));
}

function createWindow() {
  mainWindow = createMainWindow({
    icon: path.join(__dirname, "..", loadCustomer().icon),
    preload: path.join(__dirname, "preload.cjs"),
  });
  mainWindow.on("closed", () => { mainWindow = null; });

  // Warm the Windows print subsystem while the UI loads so the first print is ready sooner.
  loadPrinters(mainWindow.webContents).catch(() => {});

  if (isDev) {
    mainWindow.loadURL(`http://localhost:${devPort()}`);
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

// only one BillMaster at a time, a second launch shows the open window
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on("second-instance", () => {
    if (mainWindow) bringToFront(mainWindow);
  });
  app.whenReady().then(startApp);
}

function startApp() {
  const dataFolder = isDev ? path.join(__dirname, "..") : app.getPath("userData");
  // first run of the base app only: bring over data from older install locations,
  // other shops always start with empty databases of their own
  if (!isDev && customerName() === "base" && !hasAnyDatabase(dataFolder)) {
    const appDataPath = app.getPath("appData");
    migrateLegacyDatabase(path.join(dataFolder, DATABASE_FILE_NAME), [
      path.join(originalUserDataPath, DATABASE_FILE_NAME),
      path.join(appDataPath, "bill-master", DATABASE_FILE_NAME),
      path.join(appDataPath, "billmaster", DATABASE_FILE_NAME),
      path.join(path.dirname(app.getPath("exe")), DATABASE_FILE_NAME),
    ]);
  }
  initializeDatabase(dataFolder);
  registerHandlers();
  // read each printer's paper size now, so printing does not wait for it
  loadPrinterPapers();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
}

app.on("before-quit", closeDatabase);

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
