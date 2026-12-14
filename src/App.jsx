import { useState, useEffect } from "react";
import { Navigation } from "./components/navigation";
// import { About } from "./components/about";
import { Intro } from "./components/intro";
import { Gallery } from "./components/gallery";
import { Booking } from "./components/booking";
// import { Contact } from "./components/contact";
import { ContactLinks } from "./components/contactLinks";
import { CookieBanner } from "./components/cookieBanner";
import { getConsent } from "./analytics";
import JsonData from "./data/data.json";
import SmoothScroll from "smooth-scroll";
import "./App.css";

export const scroll = new SmoothScroll('a[href*="#"]', {
  speed: 1000,
  speedAsDuration: true,
  header: "#menu", // stop below the fixed menu, not behind it
});

const App = () => {
  const [landingPageData, setLandingPageData] = useState({});
  const [showCookieBanner, setShowCookieBanner] = useState(() => getConsent() === null);
  useEffect(() => {
    setLandingPageData(JsonData);
  }, []);

  return (
    <div>
      <Navigation />
      <Intro tagline={landingPageData.Header?.tagline} />
      <Gallery />
      {/* <About data={landingPageData.About} /> */}
      {/* <Booking data={landingPageData.Booking} /> */}
      {/* <Contact data={landingPageData.Contact} /> */}
      <ContactLinks />
      <footer className="bg-gray-800 text-white py-6">
        <div className="container">
          <p style={{ color: "black", fontSize: "12px", marginTop: "15px", marginBottom: "5px" }}>&copy; {new Date().getFullYear()} Rosie Babbra. All rights reserved.</p>
          <button type="button" className="cookie-settings" onClick={() => setShowCookieBanner(true)}>
            Cookie settings
          </button>
          <a href="/privacy.html" className="cookie-settings">Privacy</a>
        </div>
      </footer>
      {showCookieBanner && <CookieBanner onClose={() => setShowCookieBanner(false)} />}
    </div>
  );
};

export default App;
