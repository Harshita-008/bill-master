import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { homeArtFor } from "../components/home/homeArt";
import HomeHero from "../components/home/HomeHero";
import QuickLinks from "../components/home/QuickLinks";
import { homeTiles } from "../components/home/homeTiles";
import customer, { hasFeature } from "../config/customer";
import QuitDialog from "../components/ui/QuitDialog";
import useConfirmExit from "../hooks/useConfirmExit";
import { api } from "../services/api";
import { clearSession } from "../utils/activitySession";

const HomeArt = homeArtFor(customer.homeArt);

export default function HomePage() {
  const navigate = useNavigate();
  const exit = useConfirmExit();

  // back on home, no bill is being made, and alt + i opens insights
  useEffect(() => {
    clearSession("bill");
    clearSession("challan");
    const openInsights = (event) => {
      if (hasFeature("insights") && event.altKey && event.key.toLowerCase() === "i") {
        event.preventDefault();
        navigate("/insights");
      }
    };
    window.addEventListener("keydown", openInsights);
    return () => window.removeEventListener("keydown", openInsights);
  }, [navigate]);

  return (
    <div className="home">
      <div className="home-left">
        <HomeHero onCreateBill={() => navigate("/bills/new")} />
        <QuickLinks links={homeTiles.filter((tile) => hasFeature(tile.feature))} onOpen={navigate} />
      </div>

      <HomeArt />

      {exit.asking && <QuitDialog onYes={() => api.quitApp()} onNo={exit.stay} />}
    </div>
  );
}
