require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const { rateLimit } = require("express-rate-limit");

const app = express();

/* PROXY CONFIGURATION */

app.set("trust proxy", 3);

/* API RATE LIMITING */

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many enquiries. Please try again after 15 minutes.",
  },
});

const chatbotLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Please try again after 15 minutes.",
  },
});

const adminLoginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: "Too many login attempts. Please try again after 15 minutes.",
  },
});

/* CORS CONFIGURATION */

const allowedOrigins = [
  "https://techglowsolutionsindia.github.io",
  "http://127.0.0.1:5500",
  "http://localhost:5500",
];

/* CORS CONFIGURATION */

app.use(
  cors({
    origin: function (origin, callback) {
  if (!origin || allowedOrigins.includes(origin)) {
    return callback(null, true);
  }

  return callback(new Error("Origin not allowed by CORS"));
},
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);

// app.options(/.*/, cors());

app.get("/", (req, res) => {
  res.status(200).send("TechGlow Solutions backend is running");
});

app.use(express.json({ limit: "32kb" }));
app.use(express.urlencoded({
  extended: true,
  limit: "32kb",
  parameterLimit: 50,
}));

mongoose
  .connect(process.env.MONGO_URI, {
    serverSelectionTimeoutMS: 30000,
  })
  .then(() => console.log("MongoDB Connected"))
  .catch((err) => console.log("MongoDB connection error:", err.message));

const ContactSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  phone: {
    type: String,
    required: true,
    trim: true,
  },
  email: {
    type: String,
    required: true,
    trim: true,
  },
  message: {
    type: String,
    required: true,
    trim: true,
  },
  source: {
    type: String,
    default: "TechGlow Solutions Website",
  },
  status: {
    type: String,
    enum: ["New", "Contacted", "Closed"],
    default: "New",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const Contact = mongoose.model("Contact", ContactSchema);

const ChatLeadSchema = new mongoose.Schema({
  whatsapp: {
    type: String,
    required: true,
  },
  question: {
    type: String,
    default: "",
  },
  source: {
    type: String,
    default: "Chatbot",
  },
  status: {
    type: String,
    enum: ["New", "Contacted", "Closed"],
    default: "New",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const ChatLead = mongoose.model("ChatLead", ChatLeadSchema);

/* HTML ESCAPING UTILITY */

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);

/* REUSABLE EMAIL TEMPLATE */

const formatEmailDate = (date = new Date()) =>
  new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date) + " IST";

const createEmailTemplate = ({
  title,
  subtitle,
  content,
  footer,
}) => `
  <div style="background:#F5F3FF;padding:24px 12px;font-family:Arial,sans-serif;">
    <div style="max-width:650px;margin:auto;background:#FFFFFF;border:1px solid #E4E4E7;border-radius:14px;overflow:hidden;">

      <div style="background:#0B0B12;padding:24px 28px;border-bottom:4px solid #8B5CF6;">
        <p style="margin:0 0 18px;color:#A78BFA;font-size:19px;font-weight:bold;">
          TechGlow Solutions
        </p>

        <h2 style="margin:0;color:#FFFFFF;font-size:24px;line-height:1.4;">
          ${escapeHtml(title)}
        </h2>

        <p style="margin:10px 0 0;color:#D4D4D8;font-size:14px;line-height:1.6;">
          ${escapeHtml(subtitle)}
        </p>
      </div>

      <div style="padding:28px;background:#FFFFFF;color:#171722;font-size:15px;line-height:1.8;overflow-wrap:anywhere;">
        ${content}
      </div>

      <div style="background:#171722;padding:20px;text-align:center;">
        <p style="margin:0;color:#A78BFA;font-size:14px;font-weight:bold;">
          TechGlow Solutions
        </p>

        <p style="margin:8px 0 0;color:#D4D4D8;font-size:12px;">
          ${escapeHtml(footer)}
        </p>
      </div>

    </div>
  </div>
`;

/* BREVO EMAIL API */

const sendBrevoEmail = async ({ to, subject, html }) => {
  return axios.post(
    "https://api.brevo.com/v3/smtp/email",
    {
      sender: {
        name: "TechGlow Solutions",
        email: process.env.SENDER_EMAIL,
      },
      to: [{ email: to }],
      subject,
      htmlContent: html,
    },
    {
      headers: {
        accept: "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
      },
      timeout: 10000,
    },
  );
};

/* ADMIN AUTH */

const verifyAdmin = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !/^Bearer \S+$/i.test(authHeader)) {
    return res.status(401).json({
      success: false,
      message: "No token provided",
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });

    if (decoded.role !== "admin") {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    req.admin = decoded;
    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      message: "Invalid or expired token",
    });
  }
};

/* ADMIN LOGIN */

app.post("/api/admin/login", adminLoginLimiter, (req, res) => {
    const { username, password } = req.body || {};

  if (
    typeof username !== "string" ||
    typeof password !== "string" ||
    !username.trim() ||
    !password.trim() ||
    username.length > 150 ||
    password.length > 256
  ) {
    return res.status(400).json({
      success: false,
      message: "Invalid login credentials",
    });
  }

  if (
    username === process.env.ADMIN_USERNAME &&
    password === process.env.ADMIN_PASSWORD
  ) {
    const token = jwt.sign({ role: "admin" }, process.env.JWT_SECRET, {
          algorithm: "HS256",
      expiresIn: "1d",
    });

    return res.json({
      success: true,
      message: "Login successful",
      token,
    });
  }

  res.status(401).json({
    success: false,
    message: "Invalid username or password",
  });
});

/* CONTACT FORM */

app.post("/api/contact", contactLimiter, async (req, res) => {
  try {
    const normalize = (value) =>
      typeof value === "string" ? value.trim() : "";

    const body = req.body || {};

    const name = normalize(body.name);
    const phone = normalize(body.phone);
    const email = normalize(body.email);
    const message = normalize(body.message);
    const source = normalize(body.source);

    if (!name || !phone || !email || !message) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields",
      });
    }

    if (name.length < 2 || name.length > 100 || /[\r\n]/.test(name)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name between 2 and 100 characters",
      });
    }

    if (!/^[0-9]{10}$/.test(phone)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid 10-digit phone number",
      });
    }

    if (
      email.length > 254 ||
      !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address",
      });
    }

    if (message.length > 5000) {
      return res.status(400).json({
        success: false,
        message: "Message must not exceed 5000 characters",
      });
    }

    if (source.length > 150) {
      return res.status(400).json({
        success: false,
        message: "Invalid enquiry source",
      });
    }

    const enquiry = new Contact({
      name,
      phone,
      email,
      message,
      source: source || "TechGlow Solutions Website",
    });

    await enquiry.save();

    res.status(200).json({
      success: true,
      message: "Message submitted successfully",
    });

    if (process.env.BREVO_API_KEY && process.env.RECEIVER_EMAIL) {
      /* Email to owner */
      sendBrevoEmail({
        to: process.env.RECEIVER_EMAIL,
                html: createEmailTemplate({
          title: "New Project Enquiry",
          subtitle: "A new website enquiry has been received.",
          content: `
            <p><b>Name:</b> ${escapeHtml(name)}</p>
            <p><b>Phone:</b> ${escapeHtml(phone)}</p>
            <p><b>Email:</b> ${escapeHtml(email)}</p>
            <p><b>Source:</b> ${escapeHtml(enquiry.source)}</p>
            <p><b>Date:</b> ${formatEmailDate(enquiry.createdAt)}</p>
            <p><b>Status:</b> New</p>

            <p><b>Project Requirements:</b></p>

            <div style="background:#F5F3FF;border-left:4px solid #8B5CF6;padding:16px;border-radius:6px;white-space:pre-wrap;">${escapeHtml(message)}</div>
          `,
          footer: "Project Enquiry Notification",
        }),
        html: `
          <div style="max-width:650px;margin:auto;font-family:Arial,sans-serif;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
            <div style="background:#071f3f;color:#ffffff;padding:24px;">
              <h2 style="margin:0;font-size:24px;">New Project Inquiry</h2>
              <p style="margin:8px 0 0;color:#dbeafe;">Received from TechGlow Solutions website</p>
            </div>

            <div style="padding:26px;background:#ffffff;color:#0f172a;">
              <p><b>Name:</b> ${escapeHtml(name)}</p>
<p><b>Phone:</b> ${escapeHtml(phone)}</p>
<p><b>Email:</b> ${escapeHtml(email)}</p>
<p><b>Source:</b> ${escapeHtml(source || "TechGlow Solutions Website")}</p>
<p><b>Date:</b> ${new Date().toLocaleString("en-IN")}</p>
<p><b>Message:</b></p>
<div style="background:#f8f8f8;padding:12px;border-radius:8px;">
  ${escapeHtml(message)}
</div>
            </div>

            <div style="background:#f8fafc;padding:16px;text-align:center;color:#64748b;font-size:13px;">
              TechGlow Solutions - Project Inquiry Notification
            </div>
          </div>
        `,
      }).catch((error) => {
        console.error(
          "Owner email failed:",
          error.response?.status || error.code || "Email delivery failed",
        );
      });

      /* Confirmation email to customer */
      sendBrevoEmail({
        to: email,
                html: createEmailTemplate({
          title: "Thank You for Your Enquiry",
          subtitle: "Your project enquiry has been received successfully.",
          content: `
            <p>Hello <b>${escapeHtml(name)}</b>,</p>

            <p>
              Thank you for contacting <b>TechGlow Solutions</b>.
              Your project enquiry has been received and will be
              reviewed shortly.
            </p>

            <p><b>Your Phone Number:</b> ${escapeHtml(phone)}</p>
            <p><b>Submitted On:</b> ${formatEmailDate(enquiry.createdAt)}</p>

            <p><b>Your Project Requirements:</b></p>

            <div style="background:#F5F3FF;border-left:4px solid #8B5CF6;padding:16px;border-radius:6px;white-space:pre-wrap;">${escapeHtml(message)}</div>

            <p>
              I look forward to understanding your business goals
              and discussing the right website solution for your
              requirements.
            </p>

            <p>
              Best regards,<br>
              <b>TechGlow Solutions</b><br>
              Web Design &amp; Development Studio
            </p>
          `,
          footer: "Professional Web Design & Development Services",
        }),
        html: `
          <div style="max-width:650px;margin:auto;font-family:Arial,sans-serif;border:1px solid #e5e7eb;border-radius:14px;overflow:hidden;">
            <div style="background:#071f3f;color:#ffffff;padding:26px;">
              <h2 style="margin:0;font-size:24px;">Thank You for Contacting TechGlow Solutions</h2>
              <p style="margin:8px 0 0;color:#dbeafe;">We have received your message successfully.</p>
            </div>

            <div style="padding:30px;background:#ffffff;color:#0f172a;line-height:1.7;">
              <p>Hi <b>${escapeHtml(name)}</b>,</p>

              <p>
                Thank you for contacting <b>TechGlow Solutions</b>.
                We have received your project inquiry and our team will review it shortly.
              </p>

              <p><b>Your Phone Number:</b> ${escapeHtml(phone)}</p>

              <div style="background:#f8fafc;border-left:4px solid #ff7a1a;padding:14px 16px;margin:20px 0;">
                ${escapeHtml(message)}
              </div>

              <p>
                We will get back to you soon to understand your goals and discuss how we can help you build a professional website for your business.
              </p>

              <br>

              <p>
                Regards,<br>
                <b>TechGlow Solutions Team</b>
              </p>
            </div>

            <div style="background:#f8fafc;padding:16px;text-align:center;color:#64748b;font-size:13px;">
              Premium Web Design & Development Services
            </div>
          </div>
        `,
      }).catch((error) => {
        console.error(
          "Customer email failed:",
          error.response?.status || error.code || "Email delivery failed",
        );
      });
    }
  } catch (error) {
    console.error("Database operation failed:", error.name);

    res.status(500).json({
      success: false,
      message: "Failed to submit message",
    });
  }
});

/* SAVE CHATBOT LEAD */

app.post("/api/chat-leads", chatbotLimiter, async (req, res) => {
  try {
    const body = req.body || {};

    const whatsapp =
      typeof body.whatsapp === "string"
        ? body.whatsapp.trim()
        : "";

    const question =
      typeof body.question === "string"
        ? body.question.trim()
        : "";

    if (!whatsapp) {
      return res.status(400).json({
        success: false,
        message: "WhatsApp number is required",
      });
    }

    if (!/^\+?[1-9][0-9]{9,14}$/.test(whatsapp)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid WhatsApp number",
      });
    }

    if (question.length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Question must not exceed 2000 characters",
      });
    }

    const chatLead = new ChatLead({
      whatsapp,
      question: question || "Question not available",
    });

    await chatLead.save();

    res.status(200).json({
      success: true,
      message: "Chat lead saved successfully",
    });

    if (process.env.BREVO_API_KEY && process.env.RECEIVER_EMAIL) {
      sendBrevoEmail({
        to: process.env.RECEIVER_EMAIL,
                html: createEmailTemplate({
          title: "New Chatbot Lead",
          subtitle: "A new enquiry has been received through the website chatbot.",
          content: `
            <p><b>WhatsApp:</b> ${escapeHtml(whatsapp)}</p>
            <p><b>Status:</b> New</p>
            <p><b>Source:</b> Chatbot</p>
            <p><b>Date:</b> ${formatEmailDate(chatLead.createdAt)}</p>

            <p><b>Customer Question:</b></p>

            <div style="background:#F5F3FF;border-left:4px solid #8B5CF6;padding:16px;border-radius:6px;white-space:pre-wrap;">${escapeHtml(question || "Question not available")}</div>
          `,
          footer: "Chatbot Lead Notification",
        }),
        html: `
          <div style="max-width:600px;margin:auto;font-family:Arial,sans-serif;">
            <div style="background:#7a5a39;color:white;padding:20px;">
              <h2 style="margin:0;">New Chatbot Lead</h2>
            </div>
            <div style="padding:20px;border:1px solid #eee;">
              <p><b>WhatsApp:</b> ${escapeHtml(whatsapp)}</p>
              <p><b>Customer Question:</b></p>
              <div style="background:#f8f8f8;padding:12px;margin-bottom:15px;">
                ${escapeHtml(question || "Question not available")}
              </div>
              <p><b>Status:</b> New</p>
              <p><b>Source:</b> Chatbot</p>
              <p><b>Date:</b> ${new Date().toLocaleString("en-IN")}</p>
            </div>
          </div>
        `,
      }).catch((error) => {
        console.error(
          "Chatbot email failed:",
          error.response?.status || error.code || "Email delivery failed",
        );
      });
    }
  } catch (error) {
    console.error("Database operation failed:", error.name);

    res.status(500).json({
      success: false,
      message: "Failed to save chat lead",
    });
  }
});

/* GET ENQUIRIES */

app.get("/api/enquiries", verifyAdmin, async (req, res) => {
  try {
    const enquiries = await Contact.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      enquiries,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
    });
  }
});

/* GET CHATBOT LEADS */

app.get("/api/chat-leads", verifyAdmin, async (req, res) => {
  try {
    const chatLeads = await ChatLead.find().sort({ createdAt: -1 });

    res.json({
      success: true,
      chatLeads,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
    });
  }
});

/* UPDATE ENQUIRY STATUS */

app.put("/api/enquiries/:id/status", verifyAdmin, async (req, res) => {
  try {
        const { status } = req.body || {};

    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid record ID",
      });
    }

    if (!["New", "Contacted", "Closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const updated = await Contact.findByIdAndUpdate(
      req.params.id,
      { status },
        { returnDocument: "after", runValidators: true },
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    res.json({
      success: true,
      updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
    });
  }
});

/* UPDATE CHAT LEAD STATUS */

app.put("/api/chat-leads/:id/status", verifyAdmin, async (req, res) => {
  try {
       const { status } = req.body || {};

    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid record ID",
      });
    }

    if (!["New", "Contacted", "Closed"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status value",
      });
    }

    const updated = await ChatLead.findByIdAndUpdate(
      req.params.id,
      { status },
        { returnDocument: "after", runValidators: true },
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: "Record not found",
      });
    }

    res.json({
      success: true,
      updated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
    });
  }
});

/* DELETE CHATBOT LEAD */

app.delete("/api/chat-leads/:id", verifyAdmin, async (req, res) => {
  try {
    if (!mongoose.isObjectIdOrHexString(req.params.id)) {
  return res.status(400).json({
    success: false,
    message: "Invalid record ID",
  });
}

const deletedLead = await ChatLead.findByIdAndDelete(req.params.id);

    if (!deletedLead) {
      return res.status(404).json({
        success: false,
        message: "Chat lead not found",
      });
    }

    res.json({
      success: true,
      message: "Chat lead deleted successfully",
    });
  } catch (error) {
    console.log("Delete chat lead error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to delete chat lead",
    });
  }
});

/* GLOBAL ERROR HANDLING */

app.use((error, req, res, next) => {
  if (res.headersSent) {
    return next(error);
  }

  if (error.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request size exceeds the allowed limit",
    });
  }

  if (error.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid request format",
    });
  }

  if (error.message === "Origin not allowed by CORS") {
    return res.status(403).json({
      success: false,
      message: "Access denied",
    });
  }

  console.error("Server error:", error.name);

  return res.status(500).json({
    success: false,
    message: "An unexpected server error occurred",
  });
});

/* START */

app.listen(process.env.PORT, () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
