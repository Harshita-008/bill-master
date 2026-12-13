import customer from "@customer";

export default customer;

// a feature is on unless the customer turns it off
export function hasFeature(name) {
  return customer.features?.[name] !== false;
}
