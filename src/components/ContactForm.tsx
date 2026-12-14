import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { type Profile } from "../data/siteData";

interface ContactFormProps {
  profile: Profile;
}

export default function ContactForm({ profile }: ContactFormProps) {
  const [contactName, setContactName] = useState("");
  const [contactEmailInput, setContactEmailInput] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactCategory, setContactCategory] = useState("General enquiry");
  const [contactMessage, setContactMessage] = useState("");
  const [contactStatus, setContactStatus] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const MAX_CHARS = 1000;
  const charCount = contactMessage.length;

  const triggerConfetti = () => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 11000 };

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min;

    const interval = window.setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) {
        window.clearInterval(interval);
        return;
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
      });
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
      });
    }, 250);
  };

  const buildMailtoLink = (): string => {
    const subject = encodeURIComponent(`CasRael Inquiry from ${contactName || "Visitor"}`);
    const body = encodeURIComponent(
      `Name: ${contactName}\nEmail: ${contactEmailInput}\nPhone: ${contactPhone}\nEnquiry: ${contactCategory}\n\n${contactMessage}`
    );
    return `mailto:${profile.contactEmail}?subject=${subject}&body=${body}`;
  };

  const handleContactSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setContactStatus("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: contactName,
          email: contactEmailInput,
          phone: contactPhone,
          message: `[${contactCategory}] ${contactMessage}`,
        }),
      });

      if (!response.ok) {
        const text = await response.text();
        let serverMessage = "Failed to send message.";

        try {
          const body = JSON.parse(text);
          if (body?.error) {
            serverMessage = body.error;
          }
        } catch {
          serverMessage = text || serverMessage;
        }

        if (response.status >= 500) {
          window.location.href = buildMailtoLink();
          setContactStatus("Server send failed, opening your email app to complete the message.");
          return;
        }

        setContactStatus(serverMessage);
        return;
      }

      setIsSuccess(true);
      triggerConfetti();
      setContactName("");
      setContactEmailInput("");
      setContactPhone("");
      setContactCategory("General enquiry");
      setContactMessage("");

      window.setTimeout(() => setIsSuccess(false), 5000);
    } catch (error) {
      console.error(error);
      window.location.href = buildMailtoLink();
      setContactStatus("Server send failed, opening your email app to complete the message.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <motion.section
      className="contact-panel page-panel"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <div className="contact-copy">
        <span className="eyebrow">Contact CasRael</span>
        <h2>Let’s explore an opportunity together.</h2>
        <p>
          For technology projects, business partnerships, supplier discussions, or commercial enquiries, send our team a message.
        </p>

        <div className="contact-details">
          <div className="contact-card">
            <strong>Email</strong>
            <a href={`mailto:${profile.contactEmail}`}>{profile.contactEmail}</a>
          </div>
          <div className="contact-card">
            <strong>Phone</strong>
            <span>{profile.phone}</span>
          </div>
          <div className="contact-card">
            <strong>Location</strong>
            <span>{profile.location}</span>
          </div>
        </div>

        <form className="contact-form" onSubmit={handleContactSubmit}>
          <div className="form-row">
            <label>
              Name
              <input
                type="text"
                value={contactName}
                onChange={(event) => setContactName(event.target.value)}
                placeholder="Your name"
                required
                disabled={isSubmitting || isSuccess}
              />
            </label>
            <label>
              Email
              <input
                type="email"
                value={contactEmailInput}
                onChange={(event) => setContactEmailInput(event.target.value)}
                placeholder="you@example.com"
                required
                disabled={isSubmitting || isSuccess}
              />
            </label>
          </div>

          <div className="form-row">
            <label>
              Enquiry type
              <select
                value={contactCategory}
                onChange={(event) => setContactCategory(event.target.value)}
                disabled={isSubmitting || isSuccess}
              >
                <option>General enquiry</option>
                <option>Technology &amp; software</option>
                <option>Digital &amp; innovation</option>
                <option>Media, content &amp; event coverage</option>
                <option>Commerce &amp; trading</option>
                <option>Partnership</option>
                <option>Supplier or distributor</option>
                <option>Investment or commercial enquiry</option>
              </select>
            </label>
            <label>
              Phone
              <input
                type="tel"
                value={contactPhone}
                onChange={(event) => setContactPhone(event.target.value)}
                placeholder="Your phone number"
                disabled={isSubmitting || isSuccess}
              />
            </label>
          </div>

          <label>
            Message
            <textarea
              value={contactMessage}
              onChange={(event) => setContactMessage(event.target.value.slice(0, MAX_CHARS))}
              placeholder="Tell us what you would like to discuss"
              rows={5}
              required
              disabled={isSubmitting || isSuccess}
            />
            <span className={`char-counter${charCount > MAX_CHARS * 0.85 ? " near-limit" : ""}`}>
              {charCount} / {MAX_CHARS}
            </span>
          </label>

          <div className="submit-wrapper">
            <button
              type="submit"
              className={`btn-primary submit-btn${isSuccess ? " success" : ""}`}
              disabled={isSubmitting || isSuccess}
            >
              {isSubmitting ? "Sending..." : isSuccess ? "Message Sent!" : "Send Message"}
            </button>

            <AnimatePresence>
              {isSuccess && (
                <motion.div
                  role="status"
                  initial={{ opacity: 0, scale: 0.92, y: 8 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: 4 }}
                  transition={{ type: "spring", stiffness: 280, damping: 22 }}
                  className="success-badge"
                >
                  <span className="success-badge-icon" aria-hidden="true">
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </span>
                  <span className="success-badge-copy">
                    <strong>Message sent successfully</strong>
                    <span>Thank you for contacting CasRael. We’ll get back to you shortly.</span>
                  </span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {contactStatus && <p className="contact-status">{contactStatus}</p>}
        </form>

        <div className="contact-actions">
          <a
            href={`mailto:${profile.contactEmail}?subject=Contact%20CasRael`}
            className="btn-secondary"
          >
            Email Directly
          </a>
          <a
            href={profile.whatsapp}
            className="btn-secondary"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp Us
          </a>
        </div>
      </div>
    </motion.section>
  );
}
