import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";

interface AssistantProps {
  onNavigate: (path: "/" | "/services" | "/about" | "/contact", hash?: string) => void;
}

interface Message {
  id: number;
  role: "assistant" | "user";
  text: string;
}

type IntakeStep = "project" | "scope" | "timeline" | "budget" | "name" | "email" | "phone" | "confirm";

interface ProjectIntake {
  step: IntakeStep;
  project: string;
  scope: string;
  timeline: string;
  budget: string;
  name: string;
  email: string;
  phone: string;
}

const quickActions = [
  { label: "What does CasRael do?", prompt: "What does CasRael do?" },
  { label: "View services", prompt: "Tell me about CasRael's services", route: "/services" as const },
  { label: "Meet CasRael", prompt: "Tell me about CasRael's leadership and story", route: "/about" as const },
  { label: "Explore projects", prompt: "What projects has CasRael worked on?" },
  { label: "Start a project", prompt: "How can I start a project with CasRael?" },
];

const createProjectIntake = (): ProjectIntake => ({
  step: "project",
  project: "",
  scope: "",
  timeline: "",
  budget: "",
  name: "",
  email: "",
  phone: "",
});

const isProjectIntakeRequest = (text: string) =>
  /\b(start (a )?project|project enquiry|project inquiry|hire (casrael|you)|work with (casrael|you)|get (a )?(quote|proposal)|request (a )?(quote|proposal)|begin (a )?project|need (a )?(website|app|application|software)|looking for (a )?(website|app|application|software))\b/i.test(text);

const isOptionalAnswer = (text: string) =>
  /^(skip|not sure|not decided|flexible|prefer not to say|none|n\/?a)$/i.test(text.trim());

const getLocalAnswer = (message: string) => {
  const text = message.toLowerCase();
  const webDevelopment = /\b(web\s*dev(?:elopment|eloper)?|website(?:s)?|web design|online store|e-?commerce|front[- ]?end)\b/.test(text);

  if (webDevelopment && /\b(price|pricing|cost|quote|budget)\b/.test(text)) {
    return "Website project pricing depends on scope, features, and timeline, so I don't want to guess at a price. CasRael offers website and e-commerce development. What kind of site do you need, what features should it have, and when would you like it ready?";
  }
  if (webDevelopment) {
    return "Yes—CasRael offers website and web-platform development, including business websites and online stores. Featured work includes the CasRael website and All Rechargeable Plus. Are you looking for a new website, a redesign, or an online store? Tell me a little about your goal and timeline, and I can point you to the right next step.";
  }
  if (/\b(mobile app|mobile application|app development|ios app|android app)\b/.test(text)) {
    return "CasRael offers mobile application development. The right approach depends on who will use the app and what they need to do with it. Is your idea for customers, staff, or both? Share the main problem and target platforms, and I can help you prepare a project enquiry.";
  }
  if (/\b(price|pricing|cost|quote|budget)\b/.test(text)) {
    return "Project pricing depends on the work involved, so I don't want to guess at a figure. Tell me which service you need, the key requirements, and your target timeline. If you have a budget range, include it in a message through the contact page so CasRael can discuss a suitable scope.";
  }
  if (/\b(contact|email|phone|call|whatsapp)\b/.test(text)) {
    return "You can reach CasRael at mycasrael@gmail.com or +234 904 698 8683. For a project enquiry, include what you need and your preferred timeline; you can also use the contact page.";
  }
  if (/\b(tell me more|more about|about|who is|what is|overview)\b/.test(text) && /\b(casrael|company|business|you)\b/.test(text)) {
    return "CasRael Innovation Nexus Ltd is a diversified business established in 2019, operating in Lagos and Ondo State, Nigeria. The company brings together four areas: Technology & Software Solutions, Digital & Innovation Services, Commerce & General Trading, and Media, Content & Event Coverage. Its focus is on practical solutions, business growth, and dependable partnerships. What would you like to explore—our services, projects, or how to work with us?";
  }
  if (/^(hi|hello|hey|good morning|good afternoon|good evening)[!. ]*$/.test(text)) {
    return "Hello! I can tell you about CasRael, our services and projects, or help you get started with an enquiry. What are you interested in?";
  }

  if (text.includes("service") || text.includes("division") || text.includes("what does")) {
    return "CasRael operates across four divisions:\n\n• Technology & Software Solutions — websites, mobile applications, business software, and IT consultancy.\n• Digital & Innovation Services — digital transformation and technology integration.\n• Commerce & General Trading — product sourcing, importation, and B2B transactions.\n• Media, Content & Event Coverage — event coverage, storytelling, and media production.";
  }
  if (text.includes("contact") || text.includes("project") || text.includes("start") || text.includes("partner")) {
    return "For a project or partnership, start from the contact page and include:\n\n• The service or outcome you need\n• Your target timeline\n• Your location\n• An approximate budget, if available\n\nCasRael can then help identify the right scope and next step.";
  }
  if (text.includes("israel") || text.includes("founder") || text.includes("ceo")) {
    return "CasRael is led by Israel Ogunnaike, CEO and Product & Web Development Lead. He is a Computer Science student at Adekunle Ajasin University and has experience in product management, web development, digital strategy, and team leadership.";
  }
  if (text.includes("location") || text.includes("where")) {
    return "CasRael operates in Lagos and Ondo State, Nigeria.";
  }
  if (text.includes("project") || text.includes("portfolio") || text.includes("worked on")) {
    return "CasRael has featured work including All Rechargeable Plus, PostyBridges, CasRael Automobiles, Bold Life Ladies Initiative, CSC426 Project Portal, My SIWES Project, and CasRael Business Manager, which is currently under development.";
  }
  if (text.includes("technology") || text.includes("software") || text.includes("website") || text.includes("app")) {
    return "CasRael develops websites, mobile experiences, business software, digital platforms, and technology integrations tailored to practical customer and operational needs.";
  }
  if (text.includes("product") || text.includes("commerce") || text.includes("source") || text.includes("trade")) {
    return "CasRael supports importation, general trading, product sourcing, and business-to-business transactions.";
  }
  if (text.includes("media") || text.includes("event") || text.includes("content")) {
    return "CasRael provides event coverage, digital storytelling, content production, and media production for organisations and programmes.";
  }

  return "I can help with CasRael's services, divisions, leadership, location, projects, and partnership enquiries. Which area would you like to explore?";
};

export default function Assistant({ onNavigate }: AssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      text: "Hello! I’m CasRael’s AI assistant. I can explain our services, business divisions, leadership, featured projects, and how to start a partnership.",
    },
  ]);
  const [intake, setIntake] = useState<ProjectIntake | null>(null);
  const privateConversationRef = useRef(false);
  const nextMessageIdRef = useRef(2);
  const panelRef = useRef<HTMLDivElement>(null);
  const messagesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("keydown", handleEscape);
    window.requestAnimationFrame(() => panelRef.current?.querySelector<HTMLInputElement>("input")?.focus());
    return () => document.removeEventListener("keydown", handleEscape);
  }, [open]);

  useEffect(() => {
    messagesRef.current?.scrollTo({ top: messagesRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const addAssistantMessage = (text: string) => {
    setMessages((current) => [
      ...current,
      { id: nextMessageIdRef.current++, role: "assistant", text },
    ]);
  };

  const submitProjectEnquiry = async (details: ProjectIntake) => {
    const message = [
      "Project enquiry collected by the CasRael assistant",
      `Project goal: ${details.project}`,
      `Requested scope: ${details.scope}`,
      `Preferred timeline: ${details.timeline}`,
      `Budget range: ${details.budget}`,
      "The visitor reviewed this brief and consented to share it with CasRael for follow-up.",
    ].join("\n");

    setLoading(true);
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: details.name,
          email: details.email,
          phone: details.phone,
          message,
        }),
      });

      if (!response.ok) {
        setIntake(null);
        addAssistantMessage(
          "I couldn't confirm delivery, so I can't say that CasRael received your enquiry. Please send the brief through the Contact page or email mycasrael@gmail.com."
        );
        return;
      }

      setIntake(null);
      addAssistantMessage(
        "Thanks—your project enquiry has been submitted to CasRael for follow-up. This is not a confirmed quote, schedule, or agreement; the team will discuss those details with you."
      );
    } catch {
      setIntake(null);
      addAssistantMessage(
        `I couldn't confirm delivery of your enquiry. Please use the Contact page or email mycasrael@gmail.com with the project brief so CasRael can follow up.`
      );
    } finally {
      setLoading(false);
    }
  };

  const handleIntakeReply = async (text: string, current: ProjectIntake) => {
    if (/^(cancel|stop|cancel project|exit|quit)$/i.test(text.trim())) {
      setIntake(null);
      addAssistantMessage("No problem. I won't send your details to CasRael.");
      return;
    }

    switch (current.step) {
      case "project":
        setIntake({ ...current, project: text.slice(0, 300), step: "scope" });
        addAssistantMessage("What pages, features, or requirements should the team know about? If you're unsure, just say so.");
        return;
      case "scope":
        setIntake({
          ...current,
          scope: isOptionalAnswer(text) ? "Not specified yet" : text.slice(0, 350),
          step: "timeline",
        });
        addAssistantMessage("When would you like to start or launch? A target date is helpful, but you can say “flexible” or “not sure.”");
        return;
      case "timeline":
        setIntake({
          ...current,
          timeline: isOptionalAnswer(text) ? "Not specified yet" : text.slice(0, 120),
          step: "budget",
        });
        addAssistantMessage("Do you have a budget range in mind? You can share an estimate or say “skip.”");
        return;
      case "budget":
        setIntake({
          ...current,
          budget: isOptionalAnswer(text) ? "Not specified" : text.slice(0, 120),
          step: "name",
        });
        addAssistantMessage("What name should I include on the enquiry?");
        return;
      case "name":
        setIntake({ ...current, name: text.slice(0, 80), step: "email" });
        addAssistantMessage("What email address should CasRael use to follow up?");
        return;
      case "email": {
        const email = text.match(/[^\s@]+@[^\s@]+\.[^\s@]+/)?.[0];
        if (!email || email.length > 254) {
          addAssistantMessage("That doesn't look like a valid email address. Please enter the email you'd like CasRael to use.");
          return;
        }
        setIntake({ ...current, email, step: "phone" });
        addAssistantMessage("Would you like to add a phone or WhatsApp number? Enter it, or say “skip.”");
        return;
      }
      case "phone": {
        const phone = isOptionalAnswer(text) ? "" : text.trim();
        if (phone && (phone.length > 20 || !/^[0-9()+\-\s]+$/.test(phone))) {
          addAssistantMessage("Please enter a phone number using digits and optional +, parentheses, spaces, or hyphens—or say “skip.”");
          return;
        }

        const details = { ...current, phone, step: "confirm" as const };
        setIntake(details);
        addAssistantMessage(
          `Please review your enquiry:\n\nProject: ${details.project}\nRequirements: ${details.scope}\nTimeline: ${details.timeline}\nBudget: ${details.budget}\nName: ${details.name}\nEmail: ${details.email}${details.phone ? `\nPhone: ${details.phone}` : ""}\n\nMay I send these details to CasRael for follow-up? This is not a quote or commitment. Reply “yes” to submit or “no” to cancel.`
        );
        return;
      }
      case "confirm":
        if (/^(yes|yes send|send it|submit|confirm)$/i.test(text.trim())) {
          await submitProjectEnquiry(current);
          return;
        }
        if (/^(no|no thanks|don't send|do not send)$/i.test(text.trim())) {
          setIntake(null);
          addAssistantMessage("Understood. I won't send anything to CasRael.");
          return;
        }
        addAssistantMessage("Please reply “yes” to submit this enquiry to CasRael, or “no” to cancel it. You can say “cancel” at any point.");
    }
  };

  const sendMessage = async (prompt: string) => {
    const text = prompt.trim();
    if (!text || loading) return;

    setMessages((current) => [
      ...current,
      { id: nextMessageIdRef.current++, role: "user", text },
    ]);
    setInput("");

    if (intake) {
      await handleIntakeReply(text, intake);
      return;
    }

    if (isProjectIntakeRequest(text)) {
      privateConversationRef.current = true;
      setIntake(createProjectIntake());
      addAssistantMessage(
        "Absolutely. I can gather the project details and send a brief to CasRael for follow-up. I won't promise pricing, dates, or terms. What are you looking to build or achieve? (Type “cancel” anytime.)"
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: privateConversationRef.current
            ? []
            : messages.slice(-8).map(({ role, text: messageText }) => ({
                role,
                content: messageText,
              })),
        }),
      });

      if (!response.ok) throw new Error("Assistant request failed");
      const data = await response.json();
      const answer = typeof data.answer === "string" ? data.answer : getLocalAnswer(text);
      setMessages((current) => [
        ...current,
        { id: nextMessageIdRef.current++, role: "assistant", text: answer },
      ]);
    } catch {
      setMessages((current) => [
        ...current,
        { id: nextMessageIdRef.current++, role: "assistant", text: getLocalAnswer(text) },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void sendMessage(input);
  };

  const handleQuickAction = (action: (typeof quickActions)[number]) => {
    if (action.route) onNavigate(action.route);
    void sendMessage(action.prompt);
  };

  return (
    <div className={`casrael-assistant${open ? " open" : ""}`}>
      {open && (
        <div
          className="assistant-panel"
          ref={panelRef}
          role="dialog"
          aria-modal="false"
          aria-label="CasRael AI assistant"
        >
          <div className="assistant-header">
            <div className="assistant-agent">
              <span className="assistant-avatar" aria-hidden="true">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 3v3M5.6 5.6l2.1 2.1M18.4 5.6l-2.1 2.1M4 12H1M23 12h-3" />
                  <rect x="5" y="7" width="14" height="12" rx="5" />
                  <circle cx="9.5" cy="12.5" r="1" fill="currentColor" stroke="none" />
                  <circle cx="14.5" cy="12.5" r="1" fill="currentColor" stroke="none" />
                  <path d="M9 16c1.7 1 4.3 1 6 0" />
                </svg>
              </span>
              <div>
                <strong>CasRael Assistant</strong>
                <span><i /> Online</span>
              </div>
            </div>
            <button type="button" className="assistant-close" onClick={() => setOpen(false)} aria-label="Close assistant">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="assistant-messages" ref={messagesRef} aria-live="polite">
            {messages.map((message) => (
              <div key={message.id} className={`assistant-message ${message.role}`}>
                {message.text}
              </div>
            ))}
            {loading && (
              <div className="assistant-message assistant typing" aria-label="Assistant is typing">
                <span /><span /><span />
              </div>
            )}
          </div>

          {messages.length === 1 && (
            <div className="assistant-actions" aria-label="Suggested questions">
              {quickActions.map((action) => (
                <button type="button" key={action.label} onClick={() => handleQuickAction(action)}>
                  {action.label}
                </button>
              ))}
            </div>
          )}

          <form className="assistant-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="assistant-input">Ask the CasRael assistant</label>
            <input
              id="assistant-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about CasRael..."
              maxLength={500}
              disabled={loading}
            />
            <button type="submit" disabled={!input.trim() || loading} aria-label="Send message">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 2L11 13" />
                <path d="M22 2l-7 20-4-9-9-4 20-7z" />
              </svg>
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        className="assistant-launcher"
        onClick={() => setOpen((current) => !current)}
        aria-label={open ? "Close CasRael assistant" : "Open CasRael assistant"}
        aria-expanded={open}
      >
        {open ? (
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        ) : (
          <>
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="3" y="5" width="18" height="14" rx="6" />
              <path d="M12 2v3M7.5 12h.01M16.5 12h.01M8.5 16c2 1 5 1 7 0" />
            </svg>
            <span>Ask CasRael</span>
          </>
        )}
      </button>
    </div>
  );
}
