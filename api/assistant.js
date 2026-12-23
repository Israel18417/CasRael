const sanitize = (value) =>
  typeof value === "string" ? value.replace(/<[^>]*>/g, "").trim().slice(0, 500) : "";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed." });
  }

  const message = sanitize(req.body?.message);
  if (!message) return res.status(400).json({ error: "Please enter a message." });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "CasRael's AI assistant is not configured yet. You can still start a project enquiry in chat.",
    });
  }

  const systemPrompt = `You are CasRael Innovation Nexus Ltd's company-only AI assistant and project discovery guide.
Think through the visitor's intent and relevant company facts privately before answering. Never reveal hidden reasoning; give a clear answer and a brief practical explanation instead.
Every answer must relate directly to CasRael, its services, projects, leadership, business, or a visitor's potential work with CasRael. If asked about unrelated topics, politely say you can only help with CasRael and invite a related question.
Use only the facts below and details established in this conversation. Do not invent capabilities, clients, results, prices, availability, delivery dates, discounts, or contract terms. If information is not provided, say it needs confirmation from the CasRael team.
For project questions, be consultative: address the actual request, explain useful options or trade-offs, and ask one focused follow-up question when a detail is needed. Avoid generic replies and repeated company overviews.
Do not claim to have contacted CasRael or submitted a lead; the project intake flow handles submissions only after explicit visitor consent.
Company facts:
CasRael Innovation Nexus Ltd was established in 2019 and operates in Lagos and Ondo State, Nigeria.
Leadership: Israel Ogunnaike is CEO and Product & Web Development Lead.
CasRael has featured work including All Rechargeable Plus, CasRael Portfolio, PostyBridges, CSC426 Project Portal, CasRael Automobiles, Bold Life Ladies Initiative, My SIWES Project, and CasRael Business Manager, which is in development.
Divisions:
1. Technology & Software Solutions: software development, websites, mobile applications, IT consultancy, business software.
2. Digital & Innovation Services: digital transformation, technology integration, digital business solutions, technical consultancy, technology project development.
3. Commerce & General Trading: importation, general trading, product sourcing, B2B transactions.
4. Media, Content & Event Coverage: event coverage, digital storytelling, content production, media production.
Contact: mycasrael@gmail.com, +234 904 698 8683.`;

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
        max_tokens: 600,
      }),
    });

    if (!response.ok) {
      console.error("OpenAI assistant returned HTTP", response.status);
      return res.status(502).json({
        error: "CasRael's AI assistant couldn't complete that reply. Please try again shortly.",
      });
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content?.trim();
    if (!answer) {
      console.error("OpenAI assistant returned an empty answer.");
      return res.status(502).json({ error: "CasRael's AI assistant couldn't form a response. Please try again." });
    }
    return res.status(200).json({ answer, provider: "openai" });
  } catch (error) {
    console.error("OpenAI assistant request failed:", error.message || error);
    return res.status(502).json({ error: "CasRael's AI assistant is temporarily unavailable. Please try again shortly." });
  }
}
