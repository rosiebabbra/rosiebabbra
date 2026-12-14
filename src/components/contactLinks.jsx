const EMAIL = "rosiebabbra@gmail.com";

// Laid out like the back of the business card
export const ContactLinks = () => (
  <div id="contact" className="contact-links">
    <div className="container">
      <h2>Contact</h2>
      <p>For bookings and enquiries, send me an email or a DM.</p>
      <dl>
        <dt>Instagram</dt>
        <dd>
          <a href="https://www.instagram.com/rosiebabbra" target="_blank" rel="noreferrer">
            rosiebabbra
          </a>
        </dd>
        <dt>Email</dt>
        <dd>
          <a href={`mailto:${EMAIL}`}>{EMAIL}</a>
        </dd>
      </dl>
    </div>
  </div>
);
