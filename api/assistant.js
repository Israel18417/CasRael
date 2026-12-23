const sanitize = (value) =>
  typeof value === "string" ? value.replace(/<[^>]*>/g, "").trim().slice(0, 500) : "";

const localAssistantAnswer = (message) => {
  const text = message.toLowerCase();
  const webDevelopment = /\b(web\s*dev(?:elopment|eloper)?|website(?:s)?|web design|online store|e-?commerce|front[- ]?end)\b/.test(text);

  if (webDevelopment && /\b(price|pricing|cost|quote|budget)\b/.test(text)) {
    return "Website project pricing depends on the scope, features, and timeline, so I don't want to guess at a price. CasRael offers website and e-commerce development. What kind of site do you need, what features should it have, and when would you like it ready? You can share those details on the contact page for a tailored discussion.";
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
    return "CasRael works across Technology & Software Solutions, Digital & Innovation Services, Commerce & General Trading, and Media, Content & Event Coverage.";
  }
  if (text.includes("project") && (text.includes("worked") || text.includes("portfolio") || text.includes("projects"))) {
    return "CasRael's featured work includes All Rechargeable Plus, CasRael Portfolio, PostyBridges, CSC426 Project Portal, CasRael Automobiles, Bold Life Ladies Initiative, My SIWES Project, and CasRael Business Manager, which is currently under development.";
  }
  if (text.includes("contact") || text.includes("project") || text.includes("partner") || text.includes("start")) {
    return "You can discuss a project or partnership through the contact page. Share your goals, preferred timeline, and budget range, and CasRael will help identify the right next step.";
  }
  if (text.includes("israel") || text.includes("ceo") || text.includes("founder")) {
    return "CasRael is led by Israel Ogunnaike, CEO and Product & Web Development Lead.";
  }
  if (text.includes("location") || text.includes("where")) {
    return "CasRael operates in Lagos and Ondo State, Nigeria.";
  }
  return "I can help with CasRael's services, divisions, leadership, location, projects, and partnership enquiries.";
};

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const message = sanitize(req.body?.message);
  if (!message) return res.status(400).json({ error: "Please enter a message." });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(200).json({ answer: localAssistantAnswer(message), provider: "local" });
  }

  const systemPrompt = `You are the official CasRael assistant. CasRael Innovation Nexus Ltd was established in 2019 and operates in Lagos and Ondo State, Nigeria.
Leadership: Israel Ogunnaike is CEO and Product & Web Development Lead.
CasRael has featured work including All Rechargeable Plus, CasRael Portfolio, PostyBridges, CSC426 Project Portal, CasRael Automobiles, Bold Life Ladies Initiative, My SIWES Project, and CasRael Business Manager, which is in development.
Divisions:
1. Technology & Software Solutions: software development, websites, mobile applications, IT consultancy, business software.
2. Digital & Innovation Services: digital transformation, technology integration, digital business solutions, technical consultancy, technology project development.
3. Commerce & General Trading: importation, general trading, product sourcing, B2B transactions.
4. Media, Content & Event Coverage: event coverage, digital storytelling, content production, media production.
Contact: mycasrael@gmail.com, +234 904 698 8683.
Be accurate, concise, warm, and helpful. Never invent services, prices, availability, or project outcomes. Direct detailed project discussions to the contact page.`;

  try {
    const history = Array.isArray(req.body?.history)
      ? req.body.history
          .filter((item) => item && (item.role === "assistant" || item.role === "user"))
          .slice(-8)
          .map((item) => ({ role: item.role, content: sanitize(item.content).slice(0, 500) }))
      : [];
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          ...history,
          { role: "user", content: message },
        ],
        temperature: 0.4,
        max_tokens: 300,
      }),
    });

    if (!response.ok) {
      return res.status(200).json({ answer: localAssistantAnswer(message), provider: "local" });
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content?.trim();
    return res.status(200).json({
      answer: answer || localAssistantAnswer(message),
      provider: answer ? "openai" : "local",
    });
  } catch {
    return res.status(200).json({ answer: localAssistantAnswer(message), provider: "local" });
  }
}
