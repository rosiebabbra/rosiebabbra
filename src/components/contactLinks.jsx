import { useEffect, useRef } from "react";
import { trackEvent } from "../analytics";

const EMAIL = "rosiebabbra@gmail.com";

// Laid out like the back of the business card
export const ContactLinks = () => {
  const sectionRef = useRef(null);

  // Counts visitors who scroll as far as the contact details, once per visit
  useEffect(() => {
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        // Keeps watching until the visitor has accepted tracking
        if (trackEvent("contact_view")) observer.disconnect();
      },
      { threshold: 0.5 }
    );
    observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div id="contact" className="contact-links" ref={sectionRef}>
      <div className="container">
        <h2>Contact</h2>
        <p>For bookings and enquiries, send me an email or a DM.</p>
        <dl>
          <dt>Instagram</dt>
          <dd>
            <a href="https://www.instagram.com/rosiebabbra" target="_blank" rel="noreferrer" onClick={() => trackEvent("contact_click", { method: "instagram" })}>
              rosiebabbra
            </a>
          </dd>
          <dt>Email</dt>
          <dd>
            <a href={`mailto:${EMAIL}`} onClick={() => trackEvent("contact_click", { method: "email" })}>{EMAIL}</a>
          </dd>
        </dl>
      </div>
    </div>
  );
};
