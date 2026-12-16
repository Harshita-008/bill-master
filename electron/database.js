import fs from "node:fs";
import path from "node:path";
import { bringOverBillLog, bringOverChallanLog, closeActivityDb, openActivityDb } from "./db/activity-db.js";
import { BILLS_TABLES, SAVED_BILLS_SQL, closeBillsDb, openBillsDb } from "./db/bills-db.js";
import { CHALLANS_TABLES, SAVED_CHALLANS_SQL, closeChallansDb, openChallansDb } from "./db/challans-db.js";
import { DB_FILES } from "./db/files.js";
import { ITEMS_TABLES, closeItemsDb, openItemsDb } from "./db/items-db.js";
import { splitOldDatabase } from "./db/split-old-database.js";

export {
  listBillActivity, listChallanActivity, recordBillActivity, recordChallanActivity,
} from "./db/activity-db.js";
export {
  clearBills, deleteBill, getBill, getBills, saveBill, setItemDelivered,
} from "./db/bills-db.js";
export {
  deleteChallan, getChallan, getChallans, saveChallan,
} from "./db/challans-db.js";
export {
  addItems, addLedger, deleteItem, deleteItems, deleteLedger, deleteLedgers, getItemCount,
  getItems, getLedgers, importItems, updateItem, updateItems, updateLedger,
} from "./db/items-db.js";

// open the bills, challans, items and insights files that live in this folder
export function initializeDatabase(folder) {
  fs.mkdirSync(folder, { recursive: true });
  const billsDb = openBillsDb(path.join(folder, DB_FILES.bills));
  const challansDb = openChallansDb(path.join(folder, DB_FILES.challans));
  const parts = [
    { db: openItemsDb(path.join(folder, DB_FILES.items)), tables: ITEMS_TABLES },
    { db: billsDb, tables: BILLS_TABLES },
    { db: challansDb, tables: CHALLANS_TABLES },
  ];
  const movedOldDatabase = splitOldDatabase(folder, parts);

  openActivityDb(path.join(folder, DB_FILES.insights));
  bringOverBillLog(billsDb, SAVED_BILLS_SQL);
  bringOverChallanLog(challansDb, SAVED_CHALLANS_SQL);
  return { movedOldDatabase };
}

export function closeDatabase() {
  closeItemsDb();
  closeBillsDb();
  closeChallansDb();
  closeActivityDb();
}
