require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 5000;
const RESEND_API_URL = "https://api.resend.com/emails";
const RESEND_TIMEOUT_MS = 10000;
const RESEND_API_KEY = (process.env.RESEND_API_KEY || "").trim();
const CONTACT_TO_EMAIL = (process.env.CONTACT_TO_EMAIL || "yushanaththanayake@gmail.com").trim();
const rawFromEmail = (process.env.CONTACT_FROM_EMAIL || "onboarding@resend.dev").trim();
const CONTACT_FROM_EMAIL = rawFromEmail.includes("<")
  ? rawFromEmail
  : `Portfolio Contact Form <${rawFromEmail}>`;

// Normalize origins by stripping trailing slashes so FRONTEND_URL matches reliably
const normalizeOrigin = (value) => value.trim().replace(/\/+$/, "");

// Allow local Vite dev server plus comma-separated origins via FRONTEND_URL
const envOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter(Boolean);

const allowedOrigins = Array.from(new Set(["http://localhost:5173", ...envOrigins]));

// Needed when deployed behind a reverse proxy (Render, Railway, etc.) so req.ip is accurate
app.set("trust proxy", 1);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser requests (e.g. curl, health checks) with no Origin header
      if (!origin || allowedOrigins.includes(normalizeOrigin(origin))) {
        return callback(null, true);
      }
      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "OPTIONS"],
    credentials: true,
  })
);
app.use(express.json({ limit: "20kb" }));

// Warn at startup if Resend is not configured
if (!RESEND_API_KEY) {
  console.warn(
    "Warning: RESEND_API_KEY is not set. /api/contact will return 503 until configured."
  );
}

// Lightweight in-memory rate limiter for the contact form (max 5 requests / 15 min per IP)
const RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateLimitStore = new Map();

function contactRateLimiter(req, res, next) {
  const now = Date.now();
  const key = req.ip || "unknown";
  const entry = rateLimitStore.get(key);

  if (!entry || now > entry.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return next();
  }

  if (entry.count >= RATE_LIMIT_MAX) {
    return res.status(429).json({
      success: false,
      message: "Too many messages sent. Please wait a few minutes and try again.",
    });
  }

  entry.count += 1;
  return next();
}

// Periodically purge expired rate-limit entries so memory stays bounded
const cleanupInterval = setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetAt) rateLimitStore.delete(key);
  }
}, RATE_LIMIT_WINDOW_MS);
cleanupInterval.unref();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 120;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeHeader(value) {
  return String(value).replace(/[\r\n]+/g, " ").trim();
}

// Root & health check routes (prevents "Cannot GET /" on Render)
app.get("/", (req, res) => {
  res.status(200).json({ status: "ok", service: "portfolio-backend", health: "/api/health" });
});

app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

app.post("/api/contact", contactRateLimiter, async (req, res) => {
  const rawName = typeof req.body?.name === "string" ? req.body.name.trim() : "";
  const rawEmail = typeof req.body?.email === "string" ? req.body.email.trim() : "";
  const rawMessage = typeof req.body?.message === "string" ? req.body.message.trim() : "";

  if (!rawName) {
    return res.status(400).json({ success: false, message: "Name is required." });
  }
  if (rawName.length > MAX_NAME_LENGTH) {
    return res.status(400).json({ success: false, message: `Name must be ${MAX_NAME_LENGTH} characters or fewer.` });
  }
  if (!rawEmail) {
    return res.status(400).json({ success: false, message: "Email is required." });
  }
  if (rawEmail.length > MAX_EMAIL_LENGTH || !EMAIL_REGEX.test(rawEmail)) {
    return res.status(400).json({ success: false, message: "Please provide a valid email address." });
  }
  if (!rawMessage) {
    return res.status(400).json({ success: false, message: "Message is required." });
  }
  if (rawMessage.length > MAX_MESSAGE_LENGTH) {
    return res.status(400).json({
      success: false,
      message: `Message must be ${MAX_MESSAGE_LENGTH} characters or fewer.`,
    });
  }

  if (!RESEND_API_KEY) {
    return res.status(503).json({
      success: false,
      message: "Email service is not configured right now. Please try again later.",
    });
  }

  const safeSubjectName = sanitizeHeader(rawName);
  const safeReplyTo = sanitizeHeader(rawEmail);
  const safeNameHtml = escapeHtml(rawName);
  const safeEmailHtml = escapeHtml(rawEmail);
  const safeMessageHtml = escapeHtml(rawMessage).replace(/\r?\n/g, "<br/>");

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), RESEND_TIMEOUT_MS);

  try {
    const response = await fetch(RESEND_API_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: CONTACT_FROM_EMAIL,
        to: [CONTACT_TO_EMAIL],
        reply_to: safeReplyTo,
        subject: `New portfolio message from ${safeSubjectName}`,
        text: `Name: ${rawName}\nEmail: ${rawEmail}\n\nMessage:\n${rawMessage}`,
        html: `
          <div style="font-family: sans-serif; line-height: 1.6;">
            <h2>New message from your portfolio</h2>
            <p><strong>Name:</strong> ${safeNameHtml}</p>
            <p><strong>Email:</strong> ${safeEmailHtml}</p>
            <p><strong>Message:</strong></p>
            <p>${safeMessageHtml}</p>
          </div>
        `,
      }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => null);

    if (!response.ok) {
      console.error("Resend API error:", {
        status: response.status,
        name: data?.name || "UnknownError",
        message: data?.message || response.statusText || "Request rejected",
      });
      return res.status(502).json({
        success: false,
        message: "Unable to send your message right now. Please try again later.",
      });
    }

    return res.status(200).json({ success: true, message: "Message sent successfully!" });
  } catch (err) {
    const isTimeout = err?.name === "AbortError";
    console.error("Contact email send error:", {
      type: isTimeout ? "TimeoutError" : err?.name || "Error",
      message: err?.message || "Unexpected error",
    });

    if (isTimeout) {
      return res.status(504).json({
        success: false,
        message: "Email service timed out. Please try again later.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Something went wrong while sending your message. Please try again later.",
    });
  } finally {
    clearTimeout(timeoutId);
  }
});

// Return JSON instead of an HTML stack trace for CORS / body errors
app.use((err, req, res, next) => {
  if (err?.message === "Not allowed by CORS") {
    return res.status(403).json({ success: false, message: "Origin not allowed." });
  }
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ success: false, message: "Request payload is too large." });
  }
  console.error("Server error:", err);
  return res.status(500).json({ success: false, message: "Internal server error." });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
