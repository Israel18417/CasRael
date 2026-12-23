import express from "express";
import cors from "cors";
import { Low } from "lowdb";
import { JSONFile } from "lowdb/node";
import fs from "fs";
import path from "path";
import dns from "dns";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

// Prefer IPv4 for SMTP connections on networks where IPv6 is not reachable.
dns.setDefaultResultOrder("ipv4first");

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = process.env.PORT || 4000;
const HOST = process.env.HOST || "0.0.0.0";
const isProduction = process.env.NODE_ENV === "production";
const dataDir = path.join(__dirname, "data");
const dbFile = path.join(dataDir, "contacts.json");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const adapter = new JSONFile(dbFile);
const db = new Low(adapter, { contacts: [] });
await db.read();

const app = express();
if (!isProduction) {
  app.use(cors());
}
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin");
  next();
});
app.use(express.json({ limit: "10kb" }));

const smtpHost = process.env.SMTP_HOST;
const smtpPort = Number(process.env.SMTP_PORT || 587);
const smtpUser = process.env.SMTP_USER;
const smtpPass = process.env.SMTP_PASS;
const emailFrom = process.env.EMAIL_FROM || "CasRael <mycasrael@gmail.com>";
const emailTo = process.env.EMAIL_TO || "mycasrael@gmail.com";
const smtpSecure = process.env.SMTP_SECURE === "true";
const smtpAutoFallback = process.env.SMTP_AUTO_FALLBACK !== "false";

const createTransporter = (host, port, secure) =>
  nodemailer.createTransport({
    host,
    port,
    secure,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

const verifyTransporter = async (transporter) => {
  try {
    await transporter.verify();
    return true;
  } catch (error) {
    console.warn(`SMTP verify failed (${transporter.options.host}:${transporter.options.port}):`, error.message || error);
    return false;
  }
};

let transporter = null;
if (smtpHost && smtpUser && smtpPass) {
  const primaryTransporter = createTransporter(smtpHost, smtpPort, smtpSecure);
  const primaryOk = await verifyTransporter(primaryTransporter);

  if (primaryOk) {
    transporter = primaryTransporter;
  } else if (smtpAutoFallback && smtpHost.includes("gmail.com")) {
    const fallbackOptions = [];
    if (smtpPort === 587 && !smtpSecure) {
      fallbackOptions.push({ port: 465, secure: true });
    } else if (smtpPort === 465 && smtpSecure) {
      fallbackOptions.push({ port: 587, secure: false });
    }

    for (const option of fallbackOptions) {
      console.log(`Attempting Gmail fallback to ${option.secure ? "SMTPS" : "STARTTLS"} on port ${option.port}...`);
      const fallbackTransporter = createTransporter(smtpHost, option.port, option.secure);
      const fallbackOk = await verifyTransporter(fallbackTransporter);
      if (fallbackOk) {
        transporter = fallbackTransporter;
        break;
      }
    }
  }

  if (transporter) {
    console.log(`SMTP transporter ready: ${transporter.options.host}:${transporter.options.port} (secure=${transporter.options.secure})`);
  } else {
    console.warn(
      "SMTP is configured but verification failed. Check credentials and network. Host:", smtpHost, "Port:", smtpPort
    );
  }
} else {
  console.warn(
    "SMTP is not configured. Missing variables:",
    { host: !!smtpHost, user: !!smtpUser, pass: !!smtpPass }
  );
}

const RATE_LIMIT_WINDOW_MS = Number(process.env.RATE_LIMIT_WINDOW_MINUTES || 15) * 60_000;
const RATE_LIMIT_MAX_REQUESTS = Number(process.env.RATE_LIMIT_MAX_REQUESTS || 8);
const rateLimitMap = new Map();

const normalizeIp = (req) => req.ip || req.headers["x-forwarded-for"] || req.connection.remoteAddress || "unknown";

const rateLimiter = (req, res, next) => {
  const ip = normalizeIp(req);
  const now = Date.now();
  const entry = rateLimitMap.get(ip) || { count: 0, firstRequestAt: now };

  if (now - entry.firstRequestAt > RATE_LIMIT_WINDOW_MS) {
    entry.count = 0;
    entry.firstRequestAt = now;
  }

  entry.count += 1;
  rateLimitMap.set(ip, entry);

  if (entry.count > RATE_LIMIT_MAX_REQUESTS) {
    return res.status(429).json({
      error: "Too many requests. Please wait and try again later.",
    });
  }

  next();
};

const sanitize = (value) =>
  typeof value === "string"
    ? value.replace(/<[^>]*>/g, "").trim()
    : "";

const isValidEmail = (value) =>
  typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

const isValidPhone = (value) =>
  typeof value === "string" && value.length <= 20 && /^[0-9()+\-\s]*$/.test(value);

const validateContactPayload = (req, res, next) => {
  const raw = req.body || {};
  const name = sanitize(raw.name);
  const email = sanitize(raw.email);
  const phone = sanitize(raw.phone);
  const message = sanitize(raw.message);

  if (!name) {
    return res.status(400).json({ error: "Name is required." });
  }

  if (!email || !isValidEmail(email)) {
    return res.status(400).json({ error: "A valid email address is required." });
  }

  if (!message || message.length < 10 || message.length > 2000) {
    return res.status(400).json({
      error: "Message must be between 10 and 2000 characters.",
    });
  }

  if (phone && !isValidPhone(phone)) {
    return res.status(400).json({ error: "Phone number contains invalid characters." });
  }

  req.body = { name, email, phone, message };
  next();
};

const assistantRateLimit = new Map();
const assistantPromptLimit = 20;
const assistantPromptWindowMs = 10 * 60_000;

const localAssistantAnswer = (message) => {
  const text = String(message || "").toLowerCase();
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

app.post("/api/assistant", (req, res, next) => {
  const ip = normalizeIp(req);
  const now = Date.now();
  const entry = assistantRateLimit.get(ip) || { count: 0, firstRequestAt: now };
  if (now - entry.firstRequestAt > assistantPromptWindowMs) {
    entry.count = 0;
    entry.firstRequestAt = now;
  }
  entry.count += 1;
  assistantRateLimit.set(ip, entry);
  if (entry.count > assistantPromptLimit) {
    return res.status(429).json({ error: "Too many assistant requests. Please wait and try again." });
  }

  const message = sanitize(req.body?.message).slice(0, 500);
  if (!message) return res.status(400).json({ error: "Please enter a message." });
  req.assistantMessage = message;
  req.assistantHistory = Array.isArray(req.body?.history)
    ? req.body.history
        .filter((item) => item && (item.role === "assistant" || item.role === "user"))
        .slice(-8)
        .map((item) => ({ role: item.role, content: sanitize(item.content).slice(0, 500) }))
    : [];
  next();
}, async (req, res) => {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.json({ answer: localAssistantAnswer(req.assistantMessage), provider: "local" });
  }

  const systemPrompt = `You are the official CasRael assistant. CasRael Innovation Nexus Ltd was established in 2019 and operates in Lagos and Ondo State, Nigeria.
Leadership: Israel Ogunnaike is CEO and Product & Web Development Lead.
CasRael provides practical digital solutions and has featured work including All Rechargeable Plus, CasRael Portfolio, PostyBridges, CSC426 Project Portal, CasRael Automobiles, Bold Life Ladies Initiative, My SIWES Project, and the in-development CasRael Business Manager.
Divisions:
1. Technology & Software Solutions: software development, websites, mobile applications, IT consultancy, business software.
2. Digital & Innovation Services: digital transformation, technology integration, digital business solutions, technical consultancy, technology project development.
3. Commerce & General Trading: importation, general trading, product sourcing, B2B transactions.
4. Media, Content & Event Coverage: event coverage, digital storytelling, content production, media production.
Contact: mycasrael@gmail.com, +234 904 698 8683.
Be accurate, concise, warm, and helpful. Never invent services, prices, availability, or project outcomes. Direct detailed project discussions to the contact page.`;

  try {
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
          ...req.assistantHistory,
          { role: "user", content: req.assistantMessage },
        ],
        temperature: 0.4,
        max_tokens: 300,
      }),
    });

    if (!response.ok) {
      console.error("OpenAI assistant error:", response.status);
      return res.json({ answer: localAssistantAnswer(req.assistantMessage), provider: "local" });
    }

    const data = await response.json();
    const answer = data.choices?.[0]?.message?.content?.trim();
    if (!answer) {
      return res.json({ answer: localAssistantAnswer(req.assistantMessage), provider: "local" });
    }
    return res.json({ answer, provider: "openai" });
  } catch (error) {
    console.error("OpenAI assistant request failed:", error.message || error);
    return res.json({ answer: localAssistantAnswer(req.assistantMessage), provider: "local" });
  }
});

app.post("/api/contact", rateLimiter, validateContactPayload, async (req, res) => {
  const { name, email, phone, message } = req.body;

  const newContact = {
    id: Date.now(),
    name,
    email,
    phone: phone || "",
    message,
    createdAt: new Date().toISOString(),
  };

  db.data.contacts.unshift(newContact);
  await db.write();

  if (!transporter) {
    console.error("Attempted to send email but transporter is not ready.");
    return res.status(500).json({
      error:
        "Email service is not configured correctly. Please check your .env file.",
    });
  }

  try {
    console.log(`Sending email from ${emailFrom} to ${emailTo}...`);
    await transporter.sendMail({
      from: emailFrom,
      to: emailTo,
      subject: `New message from ${name} via CasRael contact form`,
      text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "N/A"}\n\nMessage:\n${message}`,
      html: `<p><strong>Name:</strong> ${name}</p><p><strong>Email:</strong> ${email}</p><p><strong>Phone:</strong> ${phone || "N/A"}</p><p><strong>Message:</strong></p><p>${message.replace(/\n/g, "<br />")}</p>`,
    });

    console.log("Email sent successfully.");
    res.json({ success: true, contact: newContact });
  } catch (sendError) {
    console.error("sendMail error details:", {
      message: sendError.message,
      code: sendError.code,
      command: sendError.command,
      response: sendError.response,
    });
    res.status(500).json({
      error: "Failed to send email notification.",
      details: sendError.message || String(sendError),
      code: sendError.code || "UNKNOWN",
    });
  }
});

app.get("/api/contacts", async (_req, res) => {
  await db.read();
  res.json({ contacts: db.data.contacts.slice(0, 50) });
});

const distDir = path.join(__dirname, "dist");
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.use((req, res, next) => {
    if (
      req.method === "GET" &&
      !req.path.startsWith("/api") &&
      !req.path.startsWith("/assets") &&
      !req.path.startsWith("/favicon")
    ) {
      return res.sendFile(path.join(distDir, "index.html"));
    }
    next();
  });
}

app.use((err, req, res, next) => {
  if (err && err.type === "entity.too.large") {
    return res.status(413).json({ error: "Request payload too large." });
  }
  next(err);
});

app.listen(PORT, "127.0.0.1", () => {
  console.log(`Contact server listening on http://127.0.0.1:${PORT}`);
});
