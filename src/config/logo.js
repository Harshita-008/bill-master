import customer from "@customer";
import shopLogo from "@customer-logo";

// the shop's own logo, or the BillMaster one for the base
export default customer.theme?.logo ? shopLogo : "./billmaster-icon.png";
