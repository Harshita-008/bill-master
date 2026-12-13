import BillArt from "./BillArt";
import BrandedBillArt from "./BrandedBillArt";

// pictures a shop can pick for the right side of the home page
const HOME_ARTS = {
  bill: BillArt,
  branded: BrandedBillArt,
};

export function homeArtFor(name) {
  return HOME_ARTS[name] || BillArt;
}
