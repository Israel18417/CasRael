const sanitize = (value) =>
  typeof value === "string" ? value.replace(/<[^>]*>/g, "").trim().slice(0, 500) : "";

const localAssistantAnswer = (message) => {
  const text = message.toLower();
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
