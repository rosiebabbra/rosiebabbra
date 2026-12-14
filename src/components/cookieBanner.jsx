import { saveConsent } from "../analytics";

export const CookieBanner = ({ onClose }) => {
  const choose = (choice) => {
    saveConsent(choice);
    onClose();
  };

  return (
    <section className="cookie-banner" aria-label="Cookie choices">
      <p>
        Can I use cookies to see how people find and use this site? If you accept, Google
        Analytics and Mixpanel will measure your visit and record how you move around the
        page. You can change your mind any time under &ldquo;Cookie settings&rdquo; at the
        bottom of the page. <a href="/privacy.html">Privacy details</a>
      </p>
      <div className="cookie-banner-buttons">
        <button type="button" onClick={() => choose("declined")}>Decline</button>
        <button type="button" onClick={() => choose("accepted")}>Accept</button>
      </div>
    </section>
  );
};
