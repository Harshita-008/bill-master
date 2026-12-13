import { LogOut } from "lucide-react";
import customer from "../../config/customer";
import ConfirmDialog from "./ConfirmDialog";

export default function QuitDialog({ onYes, onNo }) {
  return (
    <ConfirmDialog
      icon={LogOut}
      className="exit-dialog"
      title="Do you want to exit?"
      message={`${customer.appName} will close.`}
      onYes={onYes}
      onNo={onNo}
    />
  );
}
