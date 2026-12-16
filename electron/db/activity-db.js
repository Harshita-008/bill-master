import { bringOverLog, listActivity, openActivityLog, recordActivity } from "./activity-log.js";
import { openDatabase } from "./open.js";

// the insights log has its own file, so deleting bills or challans never clears the counts
let db;

export function openActivityDb(file) {
  db = openDatabase(file, "");
  openActivityLog(db, "bill_log");
  openActivityLog(db, "challan_log");
  return db;
}

export function bringOverBillLog(billsDb, savedSql) {
  bringOverLog(db, billsDb, "bill_log", savedSql);
}

export function bringOverChallanLog(challansDb, savedSql) {
  bringOverLog(db, challansDb, "challan_log", savedSql);
}

export function recordBillActivity(entry) {
  return recordActivity(db, "bill_log", entry);
}

export function recordChallanActivity(entry) {
  return recordActivity(db, "challan_log", entry);
}

export function listBillActivity() {
  return listActivity(db, "bill_log");
}

export function listChallanActivity() {
  return listActivity(db, "challan_log");
}

export function closeActivityDb() {
  if (db?.open) db.close();
}
