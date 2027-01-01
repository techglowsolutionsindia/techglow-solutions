/* =========================================================
   PURPOSE:
   Handles admin login, enquiry loading, search, filter,
   pagination, status update, Excel export, and chatbot leads.

   USED IN:
   assets/js/admin.js
========================================================= */

const API_BASE_URL = "https://techglow-solutions-api.onrender.com";

const adminLoginForm = document.getElementById("adminLoginForm");
const enquiryTableBody = document.getElementById("enquiryTableBody");
const chatLeadTableBody = document.getElementById("chatLeadTableBody");

const logoutBtn = document.getElementById("logoutBtn");
const refreshBtn = document.getElementById("refreshBtn");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const clearSearchBtn = document.getElementById("clearSearchBtn");
const statusFilter = document.getElementById("statusFilter");
const enquiryTypeFilter = document.getElementById("enquiryTypeFilter");
const dashboardMessage = document.getElementById("dashboardMessage");

const totalCount = document.getElementById("totalCount");
const newCount = document.getElementById("newCount");
const contactedCount = document.getElementById("contactedCount");
const closedCount = document.getElementById("closedCount");

const prevPageBtn = document.getElementById("prevPageBtn");
const nextPageBtn = document.getElementById("nextPageBtn");
const pageInfo = document.getElementById("pageInfo");

/* =========================================================
PURPOSE:
Get dashboard notification badge elements
========================================================= */

const customerBadge = document.getElementById("customerBadge");
const chatbotBadge = document.getElementById("chatbotBadge");

const exportPageExcelBtn = document.getElementById("exportPageExcelBtn");
const exportFilteredExcelBtn = document.getElementById(
  "exportFilteredExcelBtn",
);

const exportChatLeadsExcelBtn = document.getElementById(
  "exportChatLeadsExcelBtn",
);

const chatSearchInput = document.getElementById("chatSearchInput");
const chatStatusFilter = document.getElementById("chatStatusFilter");
const chatSearchBtn = document.getElementById("chatSearchBtn");
const clearChatSearchBtn = document.getElementById("clearChatSearchBtn");
const refreshChatLeadsBtn = document.getElementById("refreshChatLeadsBtn");

let currentPage = 1;
const rowsPerPage = 5;
let currentViewEnquiries = [];
let allEnquiries = [];

/* =========================================================
PURPOSE:
Store chatbot leads for Excel export
========================================================= */

let allChatLeads = [];

/* =========================================================
   PURPOSE:
   Admin login and token storage
========================================================= */

if (adminLoginForm) {
  adminLoginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const username = document.getElementById("adminUsername").value.trim();
    const password = document.getElementById("adminPassword").value.trim();
    const loginMessage = document.getElementById("loginMessage");

    try {
      const response = await fetch(`${API_BASE_URL}/api/admin/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (data.success) {
        sessionStorage.setItem("techglowAdminToken", data.token);
        loginMessage.style.color = "green";
        loginMessage.textContent = "Login successful. Redirecting...";

adminLoginForm.reset();

setTimeout(() => {
  window.location.replace("admin-dashboard.html");
}, 800);
      } else {
        loginMessage.style.color = "red";
        loginMessage.textContent = data.message || "Login failed";
      }
    } catch (error) {
      loginMessage.style.color = "red";
      loginMessage.textContent = "Server error. Please check backend.";
    }
  });
}

/* =========================================================
   PURPOSE:
   Protect dashboard and load data
========================================================= */

function protectDashboardSession() {
  if (!enquiryTableBody) return false;

  const token = sessionStorage.getItem("techglowAdminToken");

  if (!token) {
    document.body.style.visibility = "hidden";
    window.location.replace("admin-login.html");
    return false;
  }

  document.body.style.visibility = "visible";
  return true;
}

if (enquiryTableBody) {
  window.addEventListener("pagehide", () => {
    document.body.style.visibility = "hidden";
  });

  window.addEventListener("pageshow", () => {
    protectDashboardSession();
  });

  if (protectDashboardSession()) {
    loadEnquiries();
    loadChatLeads();
  }
}

/* =========================================================
   PURPOSE:
   Dashboard button events
========================================================= */

if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    document.body.style.visibility = "hidden";

    sessionStorage.removeItem("techglowAdminToken");
    localStorage.removeItem("techglowAdminToken");

    window.location.replace("admin-login.html");
  });
}

if (refreshBtn) {
  refreshBtn.addEventListener("click", () => {
    loadEnquiries();
    loadChatLeads();
  });
}

if (searchBtn) {
  searchBtn.addEventListener("click", () => {
    applySearchAndFilter();
  });
}

if (searchInput) {
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      applySearchAndFilter();
    }
  });
}

if (enquiryTypeFilter) {
  enquiryTypeFilter.addEventListener("change", () => {
    applySearchAndFilter();
  });
}

if (statusFilter) {
  statusFilter.addEventListener("change", () => {
    applySearchAndFilter();
  });
}

if (clearSearchBtn) {
  clearSearchBtn.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
   if (statusFilter) statusFilter.value = "All";
if (enquiryTypeFilter) enquiryTypeFilter.value = "All";

    currentPage = 1;
    renderPaginatedEnquiries(allEnquiries);
    updateStats(allEnquiries);
  });
}

if (prevPageBtn) {
  prevPageBtn.addEventListener("click", () => {
    if (currentPage > 1) {
      currentPage--;
      renderPaginatedEnquiries(currentViewEnquiries);
    }
  });
}

if (nextPageBtn) {
  nextPageBtn.addEventListener("click", () => {
    const totalPages =
      Math.ceil(currentViewEnquiries.length / rowsPerPage) || 1;

    if (currentPage < totalPages) {
      currentPage++;
      renderPaginatedEnquiries(currentViewEnquiries);
    }
  });
}

if (exportPageExcelBtn) {
  exportPageExcelBtn.addEventListener("click", () => {
    exportCurrentPageToExcel();
  });
}

if (exportFilteredExcelBtn) {
  exportFilteredExcelBtn.addEventListener("click", () => {
    exportFilteredToExcel();
  });
}

/* =========================================================
PURPOSE:
Export chatbot leads to Excel on button click
========================================================= */

if (exportChatLeadsExcelBtn) {
  exportChatLeadsExcelBtn.addEventListener("click", () => {
    exportChatLeadsToExcel();
  });
}

/* =========================================================
PURPOSE:
Search, filter, clear, and refresh chatbot leads
========================================================= */

if (chatSearchBtn) {
  chatSearchBtn.addEventListener("click", () => {
    applyChatLeadSearchAndFilter();
  });
}

if (chatSearchInput) {
  chatSearchInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      applyChatLeadSearchAndFilter();
    }
  });
}

if (chatStatusFilter) {
  chatStatusFilter.addEventListener("change", () => {
    applyChatLeadSearchAndFilter();
  });
}

if (clearChatSearchBtn) {
  clearChatSearchBtn.addEventListener("click", () => {
    if (chatSearchInput) chatSearchInput.value = "";
    if (chatStatusFilter) chatStatusFilter.value = "All";

    renderChatLeads(allChatLeads);
  });
}

if (refreshChatLeadsBtn) {
  refreshChatLeadsBtn.addEventListener("click", () => {
    loadChatLeads();
  });
}

/* =========================================================
   PURPOSE:
   Load customer enquiries from MongoDB
========================================================= */

async function loadEnquiries() {
  const token = sessionStorage.getItem("techglowAdminToken");

  enquiryTableBody.innerHTML = `
    <tr>
      <td colspan="11" class="loading-text">Loading enquiries...</td>
    </tr>
  `;

  try {
    const response = await fetch(`${API_BASE_URL}/api/enquiries`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (response.status === 401 || response.status === 403) {
      sessionStorage.removeItem("techglowAdminToken");
      window.location.href = "admin-login.html";
      return;
    }

    if (data.success) {
      allEnquiries = data.enquiries;
applySearchAndFilter();
updateStats(allEnquiries);
updateCustomerBadge(allEnquiries);
    } else {
      showDashboardMessage("Unable to load enquiries.", "red");
    }
  } catch (error) {
    showDashboardMessage("Server error. Please check backend.", "red");

    enquiryTableBody.innerHTML = `
      <tr>
        <td colspan="11" class="empty-text">Could not load enquiries.</td>
      </tr>
    `;
  }
}

/* =========================================================
   PURPOSE:
   Load chatbot WhatsApp leads from MongoDB
========================================================= */

async function loadChatLeads() {
  const token = sessionStorage.getItem("techglowAdminToken");

  if (!chatLeadTableBody) return;

  chatLeadTableBody.innerHTML = `
    <tr>
      <td colspan="5" class="loading-text">Loading chatbot leads...</td>
    </tr>
  `;

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat-leads`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const data = await response.json();

    if (response.status === 401 || response.status === 403) {
      sessionStorage.removeItem("techglowAdminToken");
      window.location.href = "admin-login.html";
      return;
    }

    if (!data.success || !Array.isArray(data.chatLeads)) {
      chatLeadTableBody.innerHTML = `
        <tr>
          <td colspan="5" class="empty-text">No chatbot leads found.</td>
        </tr>
      `;
      return;
    }

allChatLeads = data.chatLeads;
applyChatLeadSearchAndFilter();
updateChatbotBadge(allChatLeads);
  } catch (error) {
    chatLeadTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-text">Could not load chatbot leads.</td>
      </tr>
    `;
  }
}

/* =========================================================
   PURPOSE:
   Render chatbot leads table
========================================================= */

function renderChatLeads(chatLeads) {
  chatLeadTableBody.innerHTML = chatLeads
    .filter((lead) => /^[a-f0-9]{24}$/i.test(lead._id))
.map((lead) => {
      const whatsapp = lead.whatsapp || "";
      const cleanWhatsapp = whatsapp.replace(/\D/g, "");
      const status = lead.status || "New";

      const date = formatDateTime(lead.createdAt);

      const contactedDisabled = status === "Contacted" || status === "Closed";
      const closedDisabled = status === "Closed";

      return `
        <tr>
          <td>${escapeHTML(whatsapp)}</td>

          <td class="message-cell">
            ${escapeHTML(lead.question || "-")}
          </td>

          <td>${date}</td>

          <td>
            <span class="status-badge ${getStatusClass(status)}">
              ${escapeHTML(status)}
            </span>
          </td>

          <td>
            <div class="action-buttons">
              <a
                class="whatsapp-btn"
                href="https://wa.me/91${cleanWhatsapp}"
                target="_blank"
rel="noopener noreferrer"
              >
                WhatsApp
              </a>

              ${
                !contactedDisabled
                  ? `<button class="contacted-btn" onclick="updateChatLeadStatus('${lead._id}', 'Contacted')">Contacted</button>`
                  : ""
              }

              <button
  class="closed-btn"
  ${closedDisabled ? "disabled" : ""}
  onclick="${
    closedDisabled ? "" : `updateChatLeadStatus('${lead._id}', 'Closed')`
  }"
>
  ${closedDisabled ? "Closed ✓" : "Closed"}
</button>

<button
  class="delete-chat-btn"
  onclick="deleteChatLead('${lead._id}')"
>
  Delete
</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

function applyChatLeadSearchAndFilter() {
  const keyword = chatSearchInput
    ? chatSearchInput.value.toLowerCase().trim()
    : "";

  const selectedStatus = chatStatusFilter ? chatStatusFilter.value : "All";

  const filteredChatLeads = allChatLeads.filter((lead) => {
    const whatsapp = (lead.whatsapp || "").toLowerCase();
    const question = (lead.question || "").toLowerCase();
    const status = lead.status || "New";

    const matchesKeyword =
      whatsapp.includes(keyword) || question.includes(keyword);

    const matchesStatus = selectedStatus === "All" || status === selectedStatus;

    return matchesKeyword && matchesStatus;
  });

  if (filteredChatLeads.length === 0) {
    chatLeadTableBody.innerHTML = `
      <tr>
        <td colspan="5" class="empty-text">No matching chatbot leads found.</td>
      </tr>
    `;
    return;
  }

  renderChatLeads(filteredChatLeads);
}

/* =========================================================
   PURPOSE:
   Update chatbot lead status
========================================================= */

async function updateChatLeadStatus(id, status) {
  const token = sessionStorage.getItem("techglowAdminToken");

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/chat-leads/${id}/status`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      },
    );

    if (handleExpiredSession(response)) return;

const data = await response.json();

    if (data.success) {
      showDashboardMessage(`Chat lead marked as ${status}.`, "green");
      loadChatLeads();
    } else {
      showDashboardMessage("Chat lead status update failed.", "red");
    }
  } catch (error) {
    showDashboardMessage("Server error while updating chat lead.", "red");
  }
}

/* =========================================================
   PURPOSE:
   Delete chatbot lead from MongoDB
========================================================= */

async function deleteChatLead(id) {
  const token = sessionStorage.getItem("techglowAdminToken");

  const confirmDelete = confirm(
    "Are you sure you want to delete this chatbot lead?",
  );

  if (!confirmDelete) return;

  try {
    const response = await fetch(`${API_BASE_URL}/api/chat-leads/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (handleExpiredSession(response)) return;

const data = await response.json();

    if (data.success) {
      showDashboardMessage("Chat lead deleted successfully.", "green");
      loadChatLeads();
    } else {
      showDashboardMessage(data.message || "Chat lead delete failed.", "red");
    }
  } catch (error) {
    showDashboardMessage("Server error while deleting chat lead.", "red");
  }
}

/* =========================================================
   PURPOSE:
   Search and filter customer enquiries
========================================================= */

function applySearchAndFilter() {
  const keyword = searchInput ? searchInput.value.toLowerCase().trim() : "";
  const selectedStatus = statusFilter ? statusFilter.value : "All";

let filtered = [...allEnquiries];

const selectedEnquiryType = enquiryTypeFilter
  ? enquiryTypeFilter.value
  : "All";

if (selectedEnquiryType !== "All") {
  filtered = filtered.filter(
    (enquiry) =>
      (enquiry.enquiryType || "General") === selectedEnquiryType
  );
}

  if (selectedStatus !== "All") {
    filtered = filtered.filter((enquiry) => enquiry.status === selectedStatus);
  }

  if (keyword) {
    filtered = filtered.filter((enquiry) => {
      return (
        (enquiry.name || "").toLowerCase().includes(keyword) ||
        (enquiry.phone || "").toLowerCase().includes(keyword) ||
(enquiry.email || "").toLowerCase().includes(keyword) ||
(enquiry.businessName || "").toLowerCase().includes(keyword) ||
(enquiry.enquiryType || "General").toLowerCase().includes(keyword) ||
(enquiry.packageName || "").toLowerCase().includes(keyword) ||
(enquiry.preferredDate || "").toLowerCase().includes(keyword) ||
(enquiry.preferredTime || "").toLowerCase().includes(keyword) ||
getCommunicationMethodLabel(enquiry.communicationMethod).toLowerCase().includes(keyword) ||
        (enquiry.message || "").toLowerCase().includes(keyword) ||
        (enquiry.source || "").toLowerCase().includes(keyword) ||
        (enquiry.status || "").toLowerCase().includes(keyword)
      );
    });
  }

currentPage = 1;
renderPaginatedEnquiries(filtered);
}

/* =========================================================
   PURPOSE:
   Render paginated enquiry records
========================================================= */

function renderPaginatedEnquiries(enquiries) {
  currentViewEnquiries = enquiries;

  const totalPages = Math.ceil(enquiries.length / rowsPerPage) || 1;

  if (currentPage > totalPages) {
    currentPage = totalPages;
  }

  const startIndex = (currentPage - 1) * rowsPerPage;
  const endIndex = startIndex + rowsPerPage;

  renderEnquiries(enquiries.slice(startIndex, endIndex));

  if (pageInfo) {
    pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  }

  if (prevPageBtn) {
    prevPageBtn.disabled = currentPage === 1;
  }

  if (nextPageBtn) {
    nextPageBtn.disabled = currentPage === totalPages;
  }
}

/* =========================================================
   PURPOSE:
   Render customer enquiry rows
========================================================= */

function getCommunicationMethodLabel(method) {
  const labels = {
    phone: "Phone Call",
    whatsapp: "WhatsApp",
    "google-meet": "Google Meet",
  };

  return labels[method] || "-";
}

function renderEnquiries(enquiries) {
  if (!enquiries || enquiries.length === 0) {
    enquiryTableBody.innerHTML = `
      <tr>
        <td colspan="11" class="empty-text">No enquiries found.</td>
      </tr>
    `;
    return;
  }

  enquiryTableBody.innerHTML = enquiries
   .filter((enquiry) => /^[a-f0-9]{24}$/i.test(enquiry._id))
.map((enquiry) => {
      const phone = enquiry.phone || "";
      const email = enquiry.email || "";
      const status = enquiry.status || "New";
      const cleanPhone = phone.replace(/\D/g, "");
      const internationalPhone = phone.startsWith("+") ? cleanPhone : (cleanPhone.length === 10 ? `91${cleanPhone}` : cleanPhone);

      const date = enquiry.createdAt
        ? new Date(enquiry.createdAt).toLocaleDateString("en-IN")
        : "-";

      const contactedDisabled = status === "Contacted" || status === "Closed";
      const closedDisabled = status === "Closed";

      const emailSubject = encodeURIComponent(
        "TechGlow Solutions | Regarding Your Website Inquiry",
      );

      const phoneButtons = cleanPhone
        ? `
          <a class="call-btn" href="tel:+${internationalPhone}">
            Call
          </a>

          <a
            class="whatsapp-btn"
            href="https://wa.me/${internationalPhone}"
            target="_blank"
rel="noopener noreferrer"
          >
            WhatsApp
          </a>
        `
        : `
          <button type="button" class="call-btn" disabled>
            Call
          </button>

          <button type="button" class="whatsapp-btn" disabled>
            WhatsApp
          </button>
        `;

      return `
        <tr>
          <td>${escapeHTML(enquiry.name || "-")}</td>

          <td>${escapeHTML(phone || "-")}</td>

<td>${escapeHTML(email || "-")}</td>

<td>${escapeHTML(enquiry.businessName || "-")}</td>

<td>
  <span class="enquiry-type-badge ${
    enquiry.enquiryType === "Package"
      ? "enquiry-type-package"
      : "enquiry-type-general"
  }">
    ${escapeHTML(enquiry.enquiryType || "General")}
  </span>
</td>

<td class="consultation-details-cell">
  ${
    enquiry.enquiryType === "Package"
      ? `
        <div class="consultation-details">
          <div><strong>Package:</strong> ${escapeHTML(enquiry.packageName || "-")}</div>
          <div><strong>Date:</strong> ${escapeHTML(enquiry.preferredDate || "-")}</div>
          <div><strong>Time:</strong> ${escapeHTML(enquiry.preferredTime || "-")} IST</div>
          <div><strong>Method:</strong> ${escapeHTML(getCommunicationMethodLabel(enquiry.communicationMethod))}</div>
        </div>
      `
      : "-"
  }
</td>

          <td class="message-cell">
            ${escapeHTML(enquiry.message || "-")}
          </td>

          <td>${escapeHTML(enquiry.source || "TechGlow Solutions Website")}</td>

          <td>${date}</td>

          <td>
            <span class="status-badge ${getStatusClass(status)}">
              ${escapeHTML(status)}
            </span>
          </td>

          <td>
            <div class="action-buttons">
              ${phoneButtons}

<a
  class="email-btn"
  href="https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(email)}&amp;su=${emailSubject}"
  target="_blank"
  rel="noopener noreferrer"
>
  Email
</a>

              ${
                !contactedDisabled
                  ? `<button class="contacted-btn" onclick="updateStatus('${enquiry._id}', 'Contacted')">Contacted</button>`
                  : ""
              }

              <button
                class="closed-btn"
                ${closedDisabled ? "disabled" : ""}
                onclick="${
                  closedDisabled
                    ? ""
                    : `updateStatus('${enquiry._id}', 'Closed')`
                }"
              >
                ${closedDisabled ? "Closed ✓" : "Closed"}
              </button>
              <button
  class="delete-chat-btn"
  onclick="deleteEnquiry('${enquiry._id}')"
>
  Delete
</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

/* =========================================================
   PURPOSE:
   Update customer enquiry status
========================================================= */

async function updateStatus(id, status) {
  const token = sessionStorage.getItem("techglowAdminToken");

  try {
    const response = await fetch(`${API_BASE_URL}/api/enquiries/${id}/status`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });

   if (handleExpiredSession(response)) return;

const data = await response.json();

    if (data.success) {
      showDashboardMessage(`Status updated to ${status}.`, "green");
      loadEnquiries();
    } else {
      showDashboardMessage("Status update failed.", "red");
    }
  } catch (error) {
    showDashboardMessage("Server error while updating status.", "red");
  }
}

/* =========================================================
   PURPOSE:
   Delete a customer project enquiry from MongoDB
   and report the actual API error when deletion fails
========================================================= */

async function deleteEnquiry(id) {
  if (!confirm("Are you sure you want to delete this enquiry?")) {
    return;
  }

  const token = sessionStorage.getItem("techglowAdminToken");

  try {
    const response = await fetch(`${API_BASE_URL}/api/enquiries/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    if (handleExpiredSession(response)) return;

    const responseText = await response.text();

    let data;

    try {
      data = JSON.parse(responseText);
    } catch (error) {
      console.error("Delete enquiry: Invalid server response.", {
        status: response.status,
        response: responseText,
      });

      showDashboardMessage(
        `Server returned an invalid response (HTTP ${response.status}).`,
        "red"
      );
      return;
    }

    if (response.ok && data.success) {
      showDashboardMessage("Enquiry deleted successfully.", "green");
      loadEnquiries();
    } else {
      console.error("Delete enquiry failed:", {
        status: response.status,
        response: data,
      });

      showDashboardMessage(
        data.message || `Deletion failed (HTTP ${response.status}).`,
        "red"
      );
    }
  } catch (error) {
    console.error("Delete enquiry request error:", error);

    showDashboardMessage(
      "Unable to communicate with the backend server.",
      "red"
    );
  }
}

/* =========================================================
   PURPOSE:
   Update enquiry stats cards
========================================================= */

function updateStats(enquiries) {
  totalCount.textContent = enquiries.length;

  newCount.textContent = enquiries.filter(
    (item) => item.status === "New",
  ).length;

  contactedCount.textContent = enquiries.filter(
    (item) => item.status === "Contacted",
  ).length;

  closedCount.textContent = enquiries.filter(
    (item) => item.status === "Closed",
  ).length;
}

/* =========================================================
   PURPOSE:
   Export enquiry records to Excel
========================================================= */

/* =========================================================
   PURPOSE:
   Export current page enquiry records with date in filename
========================================================= */

function exportCurrentPageToExcel() {
  const visibleRows = currentViewEnquiries.slice(
    (currentPage - 1) * rowsPerPage,
    currentPage * rowsPerPage,
  );

  const today = new Date().toISOString().split("T")[0];

  exportRowsToExcel(
    visibleRows,
    `techglow-current-page-enquiries-${today}.xlsx`,
  );
}

/* =========================================================
   PURPOSE:
   Export all filtered enquiry records with date in filename
========================================================= */

function exportFilteredToExcel() {
  const today = new Date().toISOString().split("T")[0];

  exportRowsToExcel(
    currentViewEnquiries,
    `techglow-filtered-enquiries-${today}.xlsx`,
  );
}

function exportRowsToExcel(rows, fileName) {
  if (!rows || rows.length === 0) {
    alert("No enquiries available to export.");
    return;
  }

  const exportData = rows.map((enquiry) => {
    return {
      Name: enquiry.name || "",
      Phone: String(enquiry.phone || ""),
Email: enquiry.email || "",
"Business Name": enquiry.businessName || "",
"Enquiry Type": enquiry.enquiryType || "General",
"Package Name": enquiry.packageName || "",
"Preferred Date": enquiry.preferredDate || "",
"Preferred Time (IST)": enquiry.preferredTime || "",
"Communication Method": enquiry.communicationMethod
  ? getCommunicationMethodLabel(enquiry.communicationMethod)
  : "",
Message: enquiry.message || "",
      Source: enquiry.source || "TechGlow Solutions Website",
      Date: enquiry.createdAt
        ? new Date(enquiry.createdAt).toLocaleDateString("en-IN")
        : "-",
      Status: enquiry.status || "New",
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "TechGlow Enquiries");

  const range = XLSX.utils.decode_range(worksheet["!ref"]);

  for (let row = range.s.r; row <= range.e.r; row++) {
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });

      if (!worksheet[cellAddress]) continue;

      worksheet[cellAddress].s = {
        font: {
          name: "Calibri",
          sz: 12,
          bold: row === 0,
        },
        border: {
          top: { style: "thin", color: { rgb: "999999" } },
          bottom: { style: "thin", color: { rgb: "999999" } },
          left: { style: "thin", color: { rgb: "999999" } },
          right: { style: "thin", color: { rgb: "999999" } },
        },
        alignment: {
          vertical: "center",
          wrapText: true,
        },
      };
    }
  }

worksheet["!cols"] = [
  { wch: 25 }, // Name
  { wch: 16 }, // Phone
  { wch: 35 }, // Email
  { wch: 28 }, // Business Name
  { wch: 18 }, // Enquiry Type
  { wch: 18 }, // Package Name
  { wch: 18 }, // Preferred Date
  { wch: 22 }, // Preferred Time
  { wch: 25 }, // Communication Method
  { wch: 45 }, // Message
  { wch: 30 }, // Source
  { wch: 16 }, // Date
  { wch: 14 }, // Status
];

  worksheet["!rows"] = [{ hpt: 24 }];

  XLSX.writeFile(workbook, fileName);
}

/* =========================================================
PURPOSE:
Export chatbot leads to formatted Excel file
========================================================= */

function exportChatLeadsToExcel() {
  if (!allChatLeads || allChatLeads.length === 0) {
    alert("No chatbot leads available to export.");
    return;
  }

  const exportData = allChatLeads.map((lead) => {
    return {
      WhatsApp: lead.whatsapp || "",
      Question: lead.question || "",
      Date: formatDateTime(lead.createdAt),
      Status: lead.status || "New",
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(workbook, worksheet, "Chatbot Leads");

  const range = XLSX.utils.decode_range(worksheet["!ref"]);

  for (let row = range.s.r; row <= range.e.r; row++) {
    for (let col = range.s.c; col <= range.e.c; col++) {
      const cellAddress = XLSX.utils.encode_cell({ r: row, c: col });

      if (!worksheet[cellAddress]) continue;

      worksheet[cellAddress].s = {
        font: {
          name: "Calibri",
          sz: 12,
          bold: row === 0,
        },
        border: {
          top: { style: "thin", color: { rgb: "999999" } },
          bottom: { style: "thin", color: { rgb: "999999" } },
          left: { style: "thin", color: { rgb: "999999" } },
          right: { style: "thin", color: { rgb: "999999" } },
        },
        alignment: {
          vertical: "center",
          wrapText: true,
        },
      };
    }
  }

  worksheet["!cols"] = [{ wch: 18 }, { wch: 45 }, { wch: 16 }, { wch: 16 }];

  worksheet["!rows"] = [{ hpt: 24 }];

  const today = new Date().toISOString().split("T")[0];

  XLSX.writeFile(workbook, `techglow-chatbot-leads-${today}.xlsx`);
}

/* =========================================================
   PURPOSE:
   Format date and time for dashboard tables and Excel export
========================================================= */

function formatDateTime(dateValue) {
  if (!dateValue) return "-";

  const date = new Date(dateValue);

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

/* =========================================================
   PURPOSE:
   Helper functions
========================================================= */

function handleExpiredSession(response) {
  if (response.status === 401 || response.status === 403) {
    document.body.style.visibility = "hidden";

    sessionStorage.removeItem("techglowAdminToken");
    localStorage.removeItem("techglowAdminToken");

    window.location.replace("admin-login.html");
    return true;
  }

  return false;
}

function getStatusClass(status) {
  if (status === "Contacted") return "status-contacted";
  if (status === "Closed") return "status-closed";
  return "status-new";
}

function showDashboardMessage(message, color) {
  if (!dashboardMessage) return;

  dashboardMessage.style.color = color;
  dashboardMessage.textContent = message;

  setTimeout(() => {
    dashboardMessage.textContent = "";
  }, 3000);
}

function escapeHTML(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/* =========================================================
PURPOSE:
Toggle between Customer Enquiries and Chatbot Leads
Show only one dashboard section at a time
========================================================= */

const customerTab = document.getElementById("customerTab");
const chatbotTab = document.getElementById("chatbotTab");

const customerSection = document.getElementById("customerSection");

const chatbotSection = document.getElementById("chatbotSection");

function activateCustomerTab() {
  if (!customerSection || !chatbotSection) return;

  customerSection.classList.add("active-section");
  chatbotSection.classList.remove("active-section");

  customerTab?.classList.add("active");
  chatbotTab?.classList.remove("active");
}

function activateChatbotTab() {
  if (!customerSection || !chatbotSection) return;

  customerSection.classList.remove("active-section");
  chatbotSection.classList.add("active-section");

  customerTab?.classList.remove("active");
  chatbotTab?.classList.add("active");
}

customerTab?.addEventListener("click", activateCustomerTab);

chatbotTab?.addEventListener("click", activateChatbotTab);

/* Default open section */

activateCustomerTab();

/* =========================================================
PURPOSE:
Update Customer Enquiries tab badge with New enquiry count
========================================================= */

function updateCustomerBadge(enquiries) {
  if (!customerBadge) return;

  const newCustomerCount = enquiries.filter(
    (item) => item.status === "New",
  ).length;

  customerBadge.textContent = newCustomerCount;

  customerBadge.style.display = newCustomerCount > 0 ? "inline-flex" : "none";
}

/* =========================================================
PURPOSE:
Update Chatbot Leads tab badge with New chatbot lead count
========================================================= */

function updateChatbotBadge(chatLeads) {
  if (!chatbotBadge) return;

  const newChatbotCount = chatLeads.filter(
    (item) => item.status === "New",
  ).length;

  chatbotBadge.textContent = newChatbotCount;

  chatbotBadge.style.display = newChatbotCount > 0 ? "inline-flex" : "none";
}

/* =========================================================
PURPOSE:
Automatically refresh dashboard data without reloading page
========================================================= */

let dashboardAutoRefresh = null;

function startDashboardAutoRefresh() {
  if (!enquiryTableBody) return;

  dashboardAutoRefresh = setInterval(() => {
    loadEnquiries();
    loadChatLeads();
  }, 30000);
}

startDashboardAutoRefresh();

/* Clear login form when restored from browser history */
window.addEventListener("pageshow", () => {
  const username = document.getElementById("adminUsername");
  const password = document.getElementById("adminPassword");
  const message = document.getElementById("loginMessage");

  if (username && password) {
    username.value = "";
    password.value = "";

    if (message) {
      message.textContent = "";
    }
  }
});