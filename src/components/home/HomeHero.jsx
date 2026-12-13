import { ArrowRight } from "lucide-react";
import customer from "../../config/customer";
import Wordmark from "../ui/Wordmark";

export default function HomeHero({ onCreateBill }) {
  return (
    <div className="home-hero">
      <span className="home-badge">GST as applicable</span>
      <h1 className="home-title">
        {customer.wordmark
          ? <Wordmark name={customer.homeTitle} className="home-wordmark" />
          : customer.homeTitle || "Estimate"}
      </h1>

      <button className="home-create" onClick={onCreateBill} aria-label="Create new bill">
        Create new bill
        <span className="home-create-arrow">
          <ArrowRight size={18} />
        </span>
      </button>
    </div>
  );
}
