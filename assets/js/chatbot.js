/* =========================================================
   PURPOSE:
   Handles TechGlow chatbot replies, typing indicator, quick replies,
   WhatsApp lead capture, confirmation card, and sends chatbot leads
   to MongoDB through backend API.

   USED IN:
   assets/js/chatbot.js

   IMPORTANT:
   Update CHATBOT_API_BASE_URL with your TechGlow backend URL
   after backend deployment.
========================================================= */

/* For local testing, keep this blank backend disabled behavior.
   Later replace with your Render backend URL, example:
   const CHATBOT_API_BASE_URL = "https://techglow-solutions.onrender.com";
*/
/* =========================================================
   PURPOSE:
   Connect the chatbot to the deployed TechGlow backend on Render
========================================================= */

const CHATBOT_API_BASE_URL = "https://techglow-solutions-api.onrender.com";

const chatbotToggle = document.getElementById("chatbotToggle");
const chatbotBox = document.getElementById("chatbotBox");
const chatbotClose = document.getElementById("chatbotClose");
const chatbotMessages = document.getElementById("chatbotMessages");
const chatbotInput = document.getElementById("chatbotInput");
const chatbotSend = document.getElementById("chatbotSend");

const MIN_TYPING_DELAY = 3500;
const MAX_TYPING_DELAY = 12000;
const TYPING_SPEED_PER_CHARACTER = 35;

const BOT_REPLY_DELAY = 1200;

let botIsTyping = false;
let waitingForWhatsapp = false;
let leadSubmitted = false;
let lastUnansweredQuestion = "";
let postSubmitActionsDismissed = false;


/* =========================================================
   PURPOSE:
   Save and restore chatbot conversation using sessionStorage
========================================================= */

const CHATBOT_SESSION_KEY = "techglow_chatbot_session";

function saveChatSession() {
  if (!chatbotMessages) return;

  const messages = Array.from(
    chatbotMessages.querySelectorAll(".bot-message, .user-message")
  ).map((message) => ({
    text: message.textContent,
    className: message.classList.contains("user-message")
      ? "user-message"
      : message.classList.contains("lead-confirmation")
        ? "bot-message lead-confirmation"
        : "bot-message"
  }));

const sessionData = {
  messages,
  waitingForWhatsapp,
  leadSubmitted,
  lastUnansweredQuestion,
  postSubmitActionsDismissed
};

  try {
    sessionStorage.setItem(
      CHATBOT_SESSION_KEY,
      JSON.stringify(sessionData)
    );
  } catch (error) {
    console.warn("Unable to save chatbot session:", error);
  }
}

function restoreChatSession() {
  if (!chatbotMessages) return;

  try {
    const savedSession = sessionStorage.getItem(CHATBOT_SESSION_KEY);

    if (!savedSession) return;

    const sessionData = JSON.parse(savedSession);

    if (!sessionData || !Array.isArray(sessionData.messages)) return;

waitingForWhatsapp = Boolean(sessionData.waitingForWhatsapp);
leadSubmitted = Boolean(sessionData.leadSubmitted);
lastUnansweredQuestion =
  typeof sessionData.lastUnansweredQuestion === "string"
    ? sessionData.lastUnansweredQuestion
    : "";

postSubmitActionsDismissed = Boolean(
  sessionData.postSubmitActionsDismissed
);

    chatbotMessages.innerHTML = "";

    sessionData.messages.forEach((message) => {
      if (
        !message ||
        typeof message.text !== "string" ||
        !["user-message", "bot-message", "bot-message lead-confirmation"]
          .includes(message.className)
      ) {
        return;
      }

      const messageElement = document.createElement("div");
      messageElement.className = message.className;
      messageElement.textContent = message.text;

      chatbotMessages.appendChild(messageElement);
    });

    chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

  } catch (error) {
    console.warn("Unable to restore chatbot session:", error);
  }
}

function getTypingDelay(message) {
  const words = message.trim().split(/\s+/).length;
  const estimatedDelay = words * 180;

  const randomExtraDelay = Math.floor(Math.random() * 500);

  return Math.min(
    MAX_TYPING_DELAY,
    Math.max(MIN_TYPING_DELAY, estimatedDelay + randomExtraDelay),
  );
}


/* =========================================================
   PURPOSE:
   TechGlow FAQ answers
   IMPORTANT:
   Keep specific customer-intent FAQs before general FAQs
========================================================= */

const chatbotFAQs = [
  {
    keywords: [
      "hello", "hi", "hey", "good morning",
      "good afternoon", "good evening", "namaste",
    ],
    answer:
      "Hello 👋 Welcome to TechGlow Solutions! How can I help you today?",
  },

  {
    keywords: [
      "your name", "what is your name", "who are you",
      "who is this", "assistant", "bot",
    ],
    answer:
      "I'm Alex from TechGlow Support. I can guide you about our web development services, packages, project process, and how to start your website project.",
  },

  // NEW WEBSITE PROJECT ENQUIRY
  {
    keywords: [
      "need a website", "need website", "start project",
      "new project", "create website", "build website",
      "start", "requirement",
    ],
    answer:
      "Great! We'd be happy to help you create a website. Please share your business type, website requirements, preferred pages, and any features you need. You can also share your WhatsApp number so our team can contact you.",
  },

  // WEBSITE REDESIGN
  {
    keywords: [
      "redesign a website", "website redesign", "redesign",
      "revamp", "old website", "existing website",
      "improve website",
    ],
    answer:
      "Yes, we can redesign or improve an existing website by updating its layout, colours, typography, mobile responsiveness, loading speed, sections, and conversion flow. Please share your current website URL so we can understand your requirements.",
  },

  // WEBSITE SPEED OPTIMIZATION
  {
    keywords: [
      "speed optimization", "website speed",
      "speed up website", "slow website",
      "loading speed", "page speed",
      "performance optimization",
    ],
    answer:
      "Yes, we can help improve website performance and loading speed. This may include image optimization, CSS and JavaScript improvements, reducing unnecessary resources, and improving page loading performance. The exact work depends on your existing website.",
  },

  // WEBSITE MAINTENANCE
  {
    keywords: [
      "website maintenance", "maintenance",
      "website support", "support",
      "website update", "website changes",
      "after support",
    ],
    answer:
      "We provide website maintenance and support based on the project requirements. This can include content updates, minor design changes, bug fixes, technical assistance, and ongoing improvements.",
  },

  // WEBSITE PRICING
  {
    keywords: [
      "website pricing", "website price",
      "price", "pricing", "cost", "rate",
      "charges", "package", "packages",
      "budget", "quotation", "quote", "estimate",
    ],
    answer:
      "Website pricing depends on the number of pages, design complexity, features, forms, animations, and backend requirements. Share your project details and our team will recommend a suitable package and provide a quotation.",
  },

  // SERVICES
  {
    keywords: [
      "our services", "service", "services",
      "what do you do", "what you do",
      "provide", "offer",
    ],
    answer:
      "TechGlow Solutions provides website design, website development, responsive layouts, landing pages, business websites, portfolio websites, UI design, basic SEO setup, contact forms, website speed optimization, and website maintenance.",
  },

  // GENERAL WEBSITE INFORMATION
  {
    keywords: [
      "website", "web design", "web development",
      "business website", "company website",
      "portfolio website",
    ],
    answer:
      "Yes, we build modern, professional, mobile-friendly websites for businesses, startups, service providers, personal brands, and local companies.",
  },

  {
    keywords: ["basic package", "basic", "starter", "small website"],
    answer:
      "Our Basic package is suitable for small businesses or personal websites. It can include essential pages like Home, About, Services, and Contact with a clean responsive design.",
  },

  {
    keywords: ["premium package", "premium", "professional package"],
    answer:
      "Our Advanced package is suitable for growing businesses that need more sections, better design, lead forms, project showcase, FAQs, and a stronger conversion-focused layout.",
  },

  {
    keywords: [
      "process", "work process", "your process",
      "how you work", "steps", "website process",
      "development process",
    ],
    answer:
      "Our process is simple: first we understand your requirement, then plan the website structure, design the layout, develop the website, test it on devices, and finally deploy it live.",
  },

  {
    keywords: ["premium package", "premium", "pro", "professional package"],
    answer:
      "Our Premium package is suitable for businesses that need a high-end website with premium UI, animations, advanced sections, lead generation, backend features, and stronger brand presentation.",
  },

  {
    keywords: [
      "timeline", "time", "how many days",
      "how long", "delivery", "complete", "finish",
    ],
    answer:
      "Timeline depends on the project size. A basic website may take a few days, while advanced or premium websites may take longer depending on content, design, features, and revisions.",
  },

  {
    keywords: ["responsive", "mobile", "mobile friendly", "tablet", "desktop"],
    answer:
      "Yes, all TechGlow websites are designed to be responsive, so they look good on mobile, tablet, laptop, and desktop screens.",
  },

  {
    keywords: ["seo", "google", "search engine", "ranking", "meta"],
    answer:
      "We can add basic SEO setup such as title tags, meta descriptions, heading structure, image alt text, sitemap links, and clean page structure. Advanced SEO can be discussed separately.",
  },

  {
    keywords: [
      "contact form", "form", "lead form",
      "enquiry form", "email", "mail",
    ],
    answer:
      "Yes, we can add contact forms and enquiry forms. Depending on the project, enquiries can be sent to email and also stored in an admin dashboard.",
  },

  {
    keywords: [
      "admin", "dashboard", "backend", "database",
      "mongodb", "node", "express",
    ],
    answer:
      "Yes, we can build backend features such as admin dashboard, enquiry management, database storage, status updates, search, filters, and export options based on your requirement.",
  },

  {
    keywords: [
      "ecommerce", "e-commerce", "online store",
      "shopping", "cart", "payment", "products",
    ],
    answer:
      "Yes, e-commerce website features can be discussed. Product listing, cart, payment integration, order flow, and admin management depend on the required setup.",
  },

  {
    keywords: ["landing page", "single page", "one page"],
    answer:
      "Yes, we can create a modern landing page for ads, campaigns, product launches, service promotions, lead generation, and startup presentations.",
  },

  {
    keywords: [
      "hosting", "domain", "netlify", "render",
      "deployment", "server",
    ],
    answer:
      "We can guide you with domain, hosting, deployment, frontend hosting, backend hosting, and basic setup depending on your website requirement.",
  },

  {
    keywords: [
      "contact", "call", "phone", "whatsapp",
      "message", "talk", "connect",
    ],
    answer:
      "You can share your WhatsApp number here, and our team will contact you shortly to discuss your website requirement.",
  },
];

/* =========================================================
   PURPOSE:
   Display chatbot quick replies in customer journey order
========================================================= */

const quickReplies = [
  "Need a website",
  "Redesign a website",
  "Speed optimization",
  "Website maintenance",
  "Our services",
  "Website pricing",
];

/* =========================================================
   PURPOSE:
   Open, close and minimize chatbot window
========================================================= */

function openChatbot() {
  if (!chatbotBox) return;

  chatbotBox.classList.add("active");
  chatbotToggle?.classList.add("chatbot-hidden");

  if (chatbotInput) {
    setTimeout(() => chatbotInput.focus(), 250);
  }
}

function minimizeChatbot() {
  if (!chatbotBox) return;

  chatbotBox.classList.remove("active");
  chatbotToggle?.classList.remove("chatbot-hidden");
}

if (chatbotToggle) {
  chatbotToggle.addEventListener("click", openChatbot);
}

if (chatbotClose) {
  chatbotClose.addEventListener("click", minimizeChatbot);
}

document.addEventListener("click", (event) => {
  if (!chatbotBox?.classList.contains("active")) return;

  const clickedInsideChatbot = chatbotBox.contains(event.target);
  const clickedToggle = chatbotToggle?.contains(event.target);

  if (!clickedInsideChatbot && !clickedToggle) {
    minimizeChatbot();
  }
});

/* =========================================================
   PURPOSE:
   Send customer message using button click or Enter key
========================================================= */

if (chatbotSend) {
  chatbotSend.addEventListener("click", () => {
    handleUserMessage();
  });
}

if (chatbotInput) {
  chatbotInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      handleUserMessage();
    }
  });
}

  /* =========================================================
    PURPOSE:
    Restore chatbot session or display the initial welcome message
  ========================================================= */

  if (chatbotMessages) {
    restoreChatSession();

    // Show welcome message only when no previous conversation exists.
    if (chatbotMessages.children.length === 0) {
      addMessage(
        "Hello 👋 Welcome to TechGlow Solutions! How can I help you today?",
        "bot-message"
      );
    }

  if (leadSubmitted && !postSubmitActionsDismissed) {
    showPostSubmitActions();
  } else if (!waitingForWhatsapp) {
    createQuickReplies();
  }
}

/* =========================================================
   PURPOSE:
   Main message handler for customer chat
========================================================= */

function handleUserMessage(customText = "") {
  if (botIsTyping) return;

  const userText = customText || chatbotInput.value.trim();

  if (!userText) return;

  addMessage(userText, "user-message");

  if (chatbotInput) {
    chatbotInput.value = "";
  }

  if (waitingForWhatsapp) {
    captureWhatsappNumber(userText);
    return;
  }

  const botReply = getBotReply(userText);
  const typingDelay = getTypingDelay(botReply.answer);

  showTypingIndicator();

  setTimeout(() => {
    removeTypingIndicator();

    addMessage(botReply.answer, "bot-message");

    if (botReply.askWhatsapp && !leadSubmitted) {
      waitingForWhatsapp = true;
      lastUnansweredQuestion = userText;

      addMessage(
        "Please type your WhatsApp number here and our team will contact you shortly.",
        "bot-message",
      );
    }
  }, typingDelay);
}


/* =========================================================
   PURPOSE:
   Match customer questions with predefined FAQ answers
   and trigger WhatsApp lead capture when appropriate
========================================================= */

function getBotReply(userText) {
  const message = userText.toLowerCase().trim();

  const matchedFAQ = chatbotFAQs.find((faq) => {
    return faq.keywords.some((keyword) => {
      const cleanKeyword = keyword.toLowerCase().trim();

      // Exact phrase match for multi-word keywords
      if (cleanKeyword.includes(" ")) {
        return message.includes(cleanKeyword);
      }

      // Exact word match for single-word keywords
      const wordPattern = new RegExp(`\\b${cleanKeyword}\\b`, "i");
      return wordPattern.test(message);
    });
  });

  if (matchedFAQ) {
    // Trigger lead capture only for project enquiries
    // or explicit requests to contact the team.
    const shouldAskWhatsapp =
      /\b(need a website|need website|start project|new project|create website|build website)\b/i.test(message) ||
      /\b(contact|call|whatsapp)\b/i.test(message);

    return {
      answer: matchedFAQ.answer,
      askWhatsapp: shouldAskWhatsapp && !leadSubmitted,
    };
  }

  if (leadSubmitted) {
    return {
      answer:
        "Our team has already received your details. You can continue asking website-related questions here.",
      askWhatsapp: false,
    };
  }

  return {
    answer:
      "Sorry, I could not find an exact answer for this question. Our team can guide you better after checking your project requirement.",
    askWhatsapp: true,
  };
}

/* =========================================================
   PURPOSE:
   Validate WhatsApp number, save lead to backend, and show confirmation
========================================================= */

async function captureWhatsappNumber(userText) {
  const cleanedNumber = userText.replace(/\D/g, "");
  const looksLikePhoneNumber = /\d/.test(userText);

  if (cleanedNumber.length >= 10 && cleanedNumber.length <= 13) {
    waitingForWhatsapp = false;
    leadSubmitted = true;

    hideQuickReplies();
    showTypingIndicator();

    const isSaved = await saveChatLeadToBackend(
      cleanedNumber,
      lastUnansweredQuestion,
    );

    setTimeout(() => {
      removeTypingIndicator();

      if (isSaved) {
        showLeadConfirmation();
        showPostSubmitActions();
      } else {
        showLocalLeadConfirmation();
        showPostSubmitActions();
      }
    }, BOT_REPLY_DELAY);

    return;
  }

  if (looksLikePhoneNumber) {
    addMessage("Please enter a valid WhatsApp number.", "bot-message");
    return;
  }

  waitingForWhatsapp = false;

  const botReply = getBotReply(userText);
  const typingDelay = getTypingDelay(botReply.answer);

  showTypingIndicator();

  setTimeout(() => {
    removeTypingIndicator();
    addMessage(botReply.answer, "bot-message");

    if (botReply.askWhatsapp && !leadSubmitted) {
      waitingForWhatsapp = true;
      lastUnansweredQuestion = userText;

      addMessage(
        "If you would like our team to contact you, please share your WhatsApp number. You can also continue asking questions here.",
        "bot-message",
      );
    }
  }, typingDelay);
}

/* =========================================================
   PURPOSE:
   Send captured WhatsApp lead to backend MongoDB API
========================================================= */

async function saveChatLeadToBackend(whatsapp, question) {
  if (!CHATBOT_API_BASE_URL) {
    console.log("Backend URL not added yet. Lead not sent to backend.", {
      whatsapp,
      question,
    });

    return false;
  }

  try {
    const response = await fetch(`${CHATBOT_API_BASE_URL}/api/chat-leads`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },

      body: JSON.stringify({
        whatsapp,
        question: question || "Question not available",
        source: "TechGlow Solutions Chatbot",
      }),
    });

    const data = await response.json();

    return data.success === true;
  } catch (error) {
    console.log("Chat lead save error:", error);
    return false;
  }
}

/* =========================================================
   PURPOSE:
   Show confirmation card after successful backend lead submission
========================================================= */

function showLeadConfirmation() {
  const confirmationCard = document.createElement("div");

  confirmationCard.className = "bot-message lead-confirmation";

  confirmationCard.innerHTML = `
    <strong>✓ Request Submitted</strong>
    <span>Our team has received your website enquiry.</span>
    <span><b>Expected response:</b> Within 24 hours</span>
    <span>Thank you for contacting TechGlow Solutions.</span>
  `;

  chatbotMessages.appendChild(confirmationCard);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  saveChatSession();
}

/* =========================================================
   PURPOSE:
   Show confirmation during local testing when backend URL is not set
========================================================= */

function showLocalLeadConfirmation() {
  const confirmationCard = document.createElement("div");

  confirmationCard.className = "bot-message lead-confirmation";

  confirmationCard.innerHTML = `
    <strong>✓ Details Received</strong>
    <span>Your WhatsApp number was captured in the chatbot.</span>
    <span><b>Note:</b> Backend URL is not connected yet.</span>
    <span>After backend setup, this lead will be saved in the admin dashboard.</span>
  `;

  chatbotMessages.appendChild(confirmationCard);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  saveChatSession();
}

/* =========================================================
   PURPOSE:
   Show Continue Chat and Close Chat buttons after lead capture
========================================================= */


function showPostSubmitActions() {
  const actionWrapper = document.createElement("div");

  actionWrapper.className = "post-submit-actions";
  actionWrapper.id = "postSubmitActions";

  actionWrapper.innerHTML = `
    <button type="button" id="continueChatBtn">Continue Chat</button>
    <button type="button" id="closeChatBtn">Close Chat</button>
  `;

  chatbotMessages.appendChild(actionWrapper);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
  saveChatSession();

  const continueChatBtn = actionWrapper.querySelector("#continueChatBtn");
  const closeChatBtn = actionWrapper.querySelector("#closeChatBtn");

continueChatBtn.addEventListener("click", (event) => {
  event.stopPropagation();

  postSubmitActionsDismissed = true;

  actionWrapper.remove();

  // Ensure the chatbot remains open.
  openChatbot();

  // Restore quick replies.
  createQuickReplies();

  addMessage(
    "Sure, you can continue asking website-related questions.",
    "bot-message"
  );
});

  closeChatBtn.addEventListener("click", (event) => {
    event.stopPropagation();

    minimizeChatbot();
  });
}

/* =========================================================
   PURPOSE:
   Add user or bot message to chat area
========================================================= */

function addMessage(text, className) {
  const messageDiv = document.createElement("div");

  messageDiv.className = className;
  messageDiv.textContent = text;

  chatbotMessages.appendChild(messageDiv);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;

  // Save the updated conversation.
  saveChatSession();
}

/* =========================================================
   PURPOSE:
   Show and remove typing indicator
========================================================= */

function showTypingIndicator() {
  botIsTyping = true;

  const typingDiv = document.createElement("div");

  typingDiv.className = "bot-message typing-indicator";
  typingDiv.id = "typingIndicator";
  typingDiv.textContent = "Alex is typing...";

  chatbotMessages.appendChild(typingDiv);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

function removeTypingIndicator() {
  const typingIndicator = document.getElementById("typingIndicator");

  if (typingIndicator) {
    typingIndicator.remove();
  }

  botIsTyping = false;
}

/* =========================================================
   PURPOSE:
   Create quick reply buttons
========================================================= */

function createQuickReplies() {
  if (!chatbotMessages) return;

  if (document.querySelector(".quick-replies")) return;

  const quickReplyWrapper = document.createElement("div");

  quickReplyWrapper.className = "quick-replies";

  quickReplies.forEach((reply) => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = reply;

    button.addEventListener("click", () => {
      handleUserMessage(reply);
    });

    quickReplyWrapper.appendChild(button);
  });

  chatbotMessages.appendChild(quickReplyWrapper);
  chatbotMessages.scrollTop = chatbotMessages.scrollHeight;
}

/* =========================================================
   PURPOSE:
   Hide quick replies after lead submission
========================================================= */

function hideQuickReplies() {
  const quickReplyWrapper = document.querySelector(".quick-replies");

  if (quickReplyWrapper) {
    quickReplyWrapper.remove();
  }
}
