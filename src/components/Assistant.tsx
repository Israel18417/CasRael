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

interface ModelMessage {
  role: "user" | "model";
  text: string;
}

type AssistantMode = "pending" | "gemini" | "local";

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

const isExplicitEnquiryRequest = (text: string) => {
  const trimmed = text.trim();
  if (/^(how|what|when|where|can you explain)\b/i.test(trimmed)) return false;
  return /\b(start (a )?project( enquiry| inquiry)?|submit (a |an )?(project )?(enquiry|inquiry)|send (a |an )?(project )?(enquiry|inquiry)|open (the )?(project )?(enquiry|inquiry)|project (enquiry|inquiry) form)\b/i.test(
    trimmed
  );
};

const isProjectIntakeRequest = (text: string) =>
  isExplicitEnquiryRequest(text) ||
  /\b(hire (casrael|you)|work with (casrael|you)|get (a )?(quote|proposal)|request (a )?(quote|proposal)|begin (a )?project|need (a )?(website|app|application|software)|looking for (a )?(website|app|application|software))\b/i.test(
    text
  );

const isOptionalAnswer = (text: string) =>
  /^(skip|not sure|not decided|flexible|prefer not to say|none|n\/?a)$/i.test(text.trim());

const containsPersonalInfo = (text: string) => {
  if (/[^\s@]+@[^\s@]+\.[^\s@]+/.test(text)) return true;
  if (
    /\b(my name is|my email|my phone|my number is|my address|my password|account number|credit card|date of birth|passport number|social security)\b/i.test(
      text
    )
  ) {
    return true;
  }

  const scrubbed = text
    .replace(/\b(19|20)\d{2}\s*[–—-]\s*(19|20)\d{2}\b/g, " ")
    .replace(
      /(?:₦|NGN|\$|USD|EUR|GBP)\s*\d[\d,.]*(?:\s*[kmb])?(?:\s*[–—-]\s*(?:₦|NGN|\$|USD|EUR|GBP)?\s*\d[\d,.]*(?:\s*[kmb])?)?/gi,
      " "
    );

  return /\+?\d[\d\s().-]{7,}\d/.test(scrubbed);
};

const buildRequestHistory = (history: ModelMessage[], latestUserText: string): ModelMessage[] => {
  const MAX_HISTORY_MESSAGES = 12;
  const MAX_TOTAL_CHARS = 12000;
  const combined = [...history, { role: "user" as const, text: latestUserText }];
  let start = Math.max(0, combined.length - MAX_HISTORY_MESSAGES);

  // Ensure history sent to Gemini always starts on a user turn.
  while (start < combined.length - 1 && combined[start].role !== "user") {
    start += 1;
  }

  let sliced = combined.slice(start);
  while (
    sliced.length > 1 &&
    sliced.reduce((total, item) => total + item.text.length, 0) > MAX_TOTAL_CHARS
  ) {
    // Drop whole user/model turns from the front to preserve role alternation.
    sliced = sliced.slice(2);
    while (sliced.length > 1 && sliced[0].role !== "user") {
      sliced = sliced.slice(1);
    }
  }

  return sliced;
};

const answerCasRaelQuestion = (message: string, history: Message[]) => {
  const text = message.toLowerCase().trim();
  const lastAssistant = [...history].reverse().find((item) => item.role === "assistant")?.text.toLowerCase() ?? "";
  const mentionsWeb = /\b(web\s*dev|website|web design|online store|e-?commerce|front[- ]?end)\b/.test(text);
  const isContextualReply =
    /^(yes|yeah|yep|sure|okay|ok|no|not sure|i don't know|idk|both|customers|staff|skip|flexible)[!. ]*$/i.test(
      text
    );
  const isCasRaelTopic =
    /\b(casrael|company|business|service|division|project|website|web|online store|e-?commerce|app|application|software|system|digital|technology|integration|product|source|import|trading|commerce|supplier|distributor|b2b|media|event|content|leadership|israel|founder|ceo|contact|email|phone|whatsapp|location|price|pricing|cost|quote|budget|discount|deal|partner|partnership|collaborat|invest|timeline|launch|book|booking|sell|customer|staff|process|workflow|feature|requirement|scope|portfolio|hire|build|develop)\b/.test(
      text
    );

  if (/^(hi|hello|hey|good morning|good afternoon|good evening)[!. ]*$/.test(text)) {
    return "Hi! I can help you explore CasRael's services and projects, think through a website, app, or business idea, or prepare a project enquiry. If you're not sure where to start, tell me what you're hoping to do and we'll work it out together.";
  }
  if (/^(how are you|how are you doing|how's it going|what's up)[?! .]*$/.test(text)) {
    return "I'm doing well, thanks for asking! I'm here to help with CasRael's services and projects. What would you like to explore?";
  }
  if (
    /\b(how can you help|what can you help with|what do you help with|what are my options|what options do i have|what can i do)\b/.test(
      text
    )
  ) {
    return "You have a few easy starting points:\n• Learn about CasRael's services\n• Explore its projects\n• Talk through a website, app, or business challenge\n• Prepare a project enquiry\n\nIf you're unsure, tell me what you're hoping to achieve and I'll suggest a useful next step.";
  }
  if (
    /\b(tell me more|more about casrael|about casrael|who is casrael|what is casrael|what does casrael do|what do you do|overview)\b/.test(
      text
    ) ||
    (/\b(more about|tell me about)\b/.test(text) && /\b(casrael|company|business|you)\b/.test(text))
  ) {
    return "CasRael Innovation Nexus Ltd is a diversified business established in 2019, working from Lagos and Ondo State, Nigeria. The company brings together technology and software, digital innovation, commerce and trading, and media and event coverage. Its focus is practical solutions and dependable partnerships. I can walk you through a division or help you shape a project idea—what are you exploring?";
  }
  if (!isCasRaelTopic && !isContextualReply) {
    return "I’m the CasRael Company & Project Guide, so I can only help with CasRael’s services, projects, and potential work with the company. What are you looking to achieve?";
  }
  if (
    lastAssistant.includes("main outcome") &&
    /\b(sell|selling|products|product catalogue|online store|e-?commerce|shop)\b/.test(text)
  ) {
    return "That points to an online store. Common launch decisions include the product catalogue, checkout and payment options, delivery or fulfilment, and stock management. Which of those are essential for your first release? CasRael can confirm the project scope with you.";
  }
  if (mentionsWeb && /\b(price|pricing|cost|quote|budget)\b/.test(text)) {
    return "CasRael offers website and web-platform development, but project prices depend on scope and haven't been provided here. To help CasRael scope it, what should the site let your customers do—learn about your business, request a service, book, or buy online?";
  }
  if (mentionsWeb) {
    return "CasRael offers website and web-platform development, including business websites and online stores. Its featured work includes the CasRael website and All Rechargeable Plus. A good starting point is the main outcome you want: showcase your business, attract enquiries, take bookings, or sell products. Which fits your idea?";
  }
  if (/\b(mobile app|mobile application|app development|ios app|android app)\b/.test(text)) {
    return "Mobile applications are listed among CasRael's technology services. The first scoping decision is who the app serves and what task it should make easier. Is it for customers, staff, or both—and what should they be able to do?";
  }
  if (/\b(software|business system|business software|automation|dashboard|portal)\b/.test(text)) {
    return "CasRael's Technology & Software Solutions division develops software and business systems around operational needs. To make the idea concrete, which process is difficult today, who uses it, and what would a successful system help them do?";
  }
  if (/\b(digital transformation|integration|integrate|systems|digital strategy|consultancy)\b/.test(text)) {
    return "CasRael's Digital & Innovation Services include digital transformation, technology integration, and technical consultancy. A useful first step is to identify the process or systems involved and the outcome you want. Which tools or workflow are you looking to improve?";
  }
  if (/\b(product sourcing|sourcing|import|trading|commerce|supplier|distributor|b2b|trade)\b/.test(text)) {
    return "CasRael handles commerce and general trading enquiries, including product sourcing, importation, and B2B discussions. Product, quantity, destination, and supplier requirements help the team understand the opportunity. What product or trade arrangement do you have in mind?";
  }
  if (/\b(media|event coverage|event|photography|video|content production|storytelling)\b/.test(text)) {
    return "CasRael's Media, Content & Event Coverage division covers events and programmes and supports digital storytelling and media production. What kind of event or content do you need, where will it take place, and when?";
  }
  if (/\b(projects|portfolio|worked on|case studies|examples)\b/.test(text)) {
    return "Featured work includes All Rechargeable Plus (e-commerce), the CasRael corporate website, PostyBridges (automotive technology), CasRael Automobiles, Bold Life Ladies Initiative, CSC426 Project Portal, and My SIWES Project. CasRael Business Manager is still under development. Which kind of project would you like to hear more about?";
  }
  if (/\b(israel|founder|leadership|ceo)\b/.test(text)) {
    return "CasRael is led by Israel Ogunnaike, CEO and Product & Web Development Lead. His listed experience includes product management, web development, digital strategy, and team leadership. Would you like to know about the company’s services or discuss a project?";
  }
  if (/\b(location|where are you|where is casrael)\b/.test(text)) {
    return "CasRael operates in Lagos and Ondo State, Nigeria. If your project is elsewhere, tell me the location and I can include it in the enquiry for the team to review.";
  }
  if (/\b(contact|email|phone|call|whatsapp)\b/.test(text)) {
    return "You can reach CasRael at mycasrael@gmail.com or +234 904 698 8683. For a project, I can also gather the brief here and—after showing it to you and getting your permission—send it to CasRael for follow-up.";
  }
  if (/\b(price|pricing|cost|quote|budget|discount|deal|negotiate)\b/.test(text)) {
    return "I don't have approved prices or deal terms to quote, and I don't want to make up a figure. The team needs to understand the requirements before discussing cost. What service are you considering, and what outcome do you need?";
  }
  if (/\b(partner|partnership|work with|collaborat|invest)\b/.test(text)) {
    return "CasRael welcomes relevant partnership and business enquiries, but I can't agree to terms on the company's behalf. I can help prepare a brief for the team: what opportunity are you proposing, and what would each side contribute?";
  }
  if (/\b(yes|yeah|sure|okay|ok|that one|both|customers|staff)\b/.test(text) && lastAssistant.includes("?")) {
    if (lastAssistant.includes("site") || lastAssistant.includes("sell") || lastAssistant.includes("book")) {
      return "Thanks, that helps narrow the website direction. The next useful details are the audience, must-have pages or features, and any target launch date. If you'd like, say “start a project” and I’ll collect a brief for CasRael.";
    }
    if (lastAssistant.includes("who the app serves") || lastAssistant.includes("what should they be able")) {
      return "Got it. A useful next step is to list the top tasks those users should complete and what devices they use. Say “start a project” if you'd like me to collect the details for CasRael.";
    }
  }

  if (lastAssistant.includes("website") || lastAssistant.includes("site should")) {
    return "For the website idea, think about the primary visitor action, essential pages or features, and any systems it must connect to. CasRael can review those requirements; what is the most important action visitors should take?";
  }
  if (lastAssistant.includes("process is difficult") || lastAssistant.includes("workflow")) {
    return "That sounds like a useful starting point for scoping a business system. Describe the current steps, who performs them, and where delays or errors happen. CasRael can review the requirements; I can't promise a specific solution before the team assesses them.";
  }
  if (lastAssistant.includes("event or content")) {
    return "For event or content coverage, the most useful details are the format, location, date, and what you need delivered. Which of those have you decided so far?";
  }

  return "I can help with CasRael's four divisions—Technology & Software, Digital & Innovation, Commerce & Trading, and Media & Events—plus its projects, leadership, and project enquiries. Tell me what you’re trying to achieve, and I’ll help you work out a useful next step.";
};

export default function Assistant({ onNavigate }: AssistantProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [assistantMode, setAssistantMode] = useState<AssistantMode>("pending");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      role: "assistant",
      text: "Hello! I’m the CasRael Company & Project Guide. I can answer common company questions and help you prepare a project enquiry.",
    },
  ]);
  const [modelHistory, setModelHistory] = useState<ModelMessage[]>([]);
  const [intake, setIntake] = useState<ProjectIntake | null>(null);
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

  const startProjectIntake = () => {
    if (intake || loading) return;
    setIntake(createProjectIntake());
    addAssistantMessage(
      "Absolutely. I can gather the project details and send a brief to CasRael for follow-up. These details stay out of Gemini and are only sent after you review and confirm them. I won't promise pricing, dates, or terms.\n\nWhat are you looking to build or achieve? (Type “cancel” anytime.)"
    );
  };

  const handleGeminiMessage = async (text: string) => {
    if (containsPersonalInfo(text)) {
      addAssistantMessage(
        "Please remove personal or sensitive details before chatting with Gemini. You can share contact information safely via the “Project enquiry” button below, which stays outside the AI conversation."
      );
      return;
    }

    const nextHistory = buildRequestHistory(modelHistory, text);
    setLoading(true);

    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ageConfirmed: true,
          privacyConsent: true,
          messages: nextHistory,
        }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        if (result?.code === "REGION_RESTRICTED" || result?.code === "REGION_UNAVAILABLE") {
          addAssistantMessage(
            `${result.error} You can switch to the local guide below; it does not send chat messages to an AI provider.`
          );
          return;
        }
        addAssistantMessage(
          result?.error || "Gemini couldn't complete that reply. Please try again shortly."
        );
        return;
      }

      if (typeof result?.reply !== "string" || !result.reply.trim()) {
        addAssistantMessage("Gemini returned an empty reply. Please try asking another way.");
        return;
      }

      const reply: string = result.reply.trim();
      setModelHistory((current) =>
        [
          ...current,
          { role: "user" as const, text },
          { role: "model" as const, text: reply },
        ].slice(-12)
      );
      addAssistantMessage(reply);
    } catch {
      addAssistantMessage(
        "I couldn't reach Gemini just now. Please try again shortly or switch to the local guide."
      );
    } finally {
      setLoading(false);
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

    if (assistantMode === "gemini") {
      if (isExplicitEnquiryRequest(text)) {
        startProjectIntake();
        return;
      }
      await handleGeminiMessage(text);
      return;
    }

    if (isProjectIntakeRequest(text)) {
      startProjectIntake();
      return;
    }

    addAssistantMessage(answerCasRaelQuestion(text, messages));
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
          aria-label="CasRael company and project guide"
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
                <strong>CasRael Project Guide</strong>
                <span>
                  {assistantMode === "gemini"
                    ? "Gemini AI · company & project support"
                    : assistantMode === "local"
                      ? "Local company & project guide"
                      : "Company & project support"}
                </span>
              </div>
            </div>
            <button type="button" className="assistant-close" onClick={() => setOpen(false)} aria-label="Close assistant">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="assistant-messages" ref={messagesRef} aria-live="polite">
            {assistantMode === "pending" && (
              <div className="assistant-consent">
                <strong>Optional Gemini AI chat</strong>
                <p>
                  Gemini chat is for adults 18+ and is unavailable in the EEA, UK, or Switzerland.
                  If you continue, your chat messages are sent to Google. On its free tier, Google
                  may use them to improve its products, and human reviewers may process them. Do
                  not share personal, sensitive, or confidential information.
                </p>
                <p>
                  Project enquiry details—including your name and contact information—stay out of
                  Gemini and are sent to CasRael only if you review and confirm the enquiry.
                </p>
                <button
                  type="button"
                  className="assistant-consent-primary"
                  onClick={() => {
                    setModelHistory([]);
                    setAssistantMode("gemini");
                  }}
                >
                  I’m 18+ and agree — continue
                </button>
                <button
                  type="button"
                  className="assistant-consent-secondary"
                  onClick={() => setAssistantMode("local")}
                >
                  Use the local guide instead
                </button>
              </div>
            )}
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

          {messages.length === 1 && assistantMode !== "pending" && (
            <div className="assistant-actions" aria-label="Suggested questions">
              {quickActions.map((action) => (
                <button type="button" key={action.label} onClick={() => handleQuickAction(action)}>
                  {action.label}
                </button>
              ))}
            </div>
          )}

          {assistantMode !== "pending" && (
            <div className="assistant-mode-control">
              <span>
                {assistantMode === "gemini"
                  ? "Gemini AI enabled"
                  : "Local guide · no AI provider"}
              </span>
              <div className="assistant-mode-actions">
                {!intake && (
                  <button type="button" onClick={startProjectIntake} disabled={loading}>
                    Project enquiry
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setModelHistory([]);
                    setAssistantMode(assistantMode === "gemini" ? "local" : "pending");
                  }}
                >
                  {assistantMode === "gemini" ? "Local guide" : "Gemini notice"}
                </button>
              </div>
            </div>
          )}

          <form className="assistant-form" onSubmit={handleSubmit}>
            <label className="sr-only" htmlFor="assistant-input">Ask the CasRael assistant</label>
            <input
              id="assistant-input"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder={
                assistantMode === "pending"
                  ? "Choose a chat option above..."
                  : "Ask about CasRael..."
              }
              maxLength={500}
              disabled={loading || assistantMode === "pending"}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading || assistantMode === "pending"}
              aria-label="Send message"
            >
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
