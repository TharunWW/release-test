/* Leave Management frontend. Pages: Team approvals (US-3). */

function getToken() {
  return window.localStorage.getItem("token");
}

async function api(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + getToken(),
      ...(options.headers || {}),
    },
  });
  let data = null;
  try { data = await res.json(); } catch (e) { /* no body */ }
  if (!res.ok) {
    const err = new Error((data && data.detail) || "Something went wrong");
    err.status = res.status;
    throw err;
  }
  return data;
}

function esc(value) {
  const d = document.createElement("div");
  d.textContent = value == null ? "" : String(value);
  return d.innerHTML;
}

function showToast(message, type) {
  const host = document.getElementById("toast-host");
  if (!host) return;
  const el = document.createElement("div");
  el.className = "toast" + (type === "error" ? " toast-error" : "");
  el.textContent = message;
  host.appendChild(el);
  setTimeout(() => el.remove(), 4000);
}

function formatRange(r) {
  const same = r.start_date === r.end_date;
  const days = r.days + (r.days === 1 ? " working day" : " working days");
  return (same ? r.start_date : r.start_date + " to " + r.end_date) + " \u00b7 " + days;
}

function renderEmptyState() {
  return (
    '<div class="card empty" data-testid="empty-state">' +
    '<div class="empty-icon" aria-hidden="true">&#10003;</div>' +
    "<h3>You're all caught up</h3>" +
    "<p>No leave requests are waiting for your decision. New requests from your team will show up here.</p>" +
    "</div>"
  );
}

function renderApprovalCard(item) {
  return (
    '<article class="card" data-request-id="' + item.id + '">' +
    '<div class="request-head"><div>' +
    "<h3>" + esc(item.employee_name) + "</h3>" +
    '<div class="meta">' + esc(formatRange(item)) + "</div></div>" +
    '<span class="chip chip-pending">&#9719; Pending</span></div>' +
    '<p class="reason">' + esc(item.reason) + "</p>" +
    '<div class="field"><label for="comment-' + item.id + '">Comment (optional)</label>' +
    '<textarea id="comment-' + item.id + '" maxlength="500" placeholder="Add a note for the employee"></textarea>' +
    '<div class="help">The employee sees this with your decision.</div></div>' +
    '<div class="actions">' +
    '<button class="btn btn-primary" data-action="approved">Approve</button>' +
    '<button class="btn btn-danger-outline" data-action="rejected">Reject</button>' +
    "</div></article>"
  );
}

async function decideRequest(id, decision, comment) {
  return api("/api/approvals/" + id + "/decision", {
    method: "POST",
    body: JSON.stringify({ decision, comment: comment || null }),
  });
}

function renderApprovalsList(container, items) {
  if (!items.length) {
    container.innerHTML = renderEmptyState();
    return;
  }
  container.innerHTML = items.map(renderApprovalCard).join("");
  container.querySelectorAll("button[data-action]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const card = btn.closest("[data-request-id]");
      const id = Number(card.dataset.requestId);
      const comment = card.querySelector("textarea").value.trim();
      card.querySelectorAll("button").forEach((b) => (b.disabled = true));
      try {
        await decideRequest(id, btn.dataset.action, comment);
        showToast(btn.dataset.action === "approved" ? "Request approved" : "Request rejected");
        items = items.filter((i) => i.id !== id);
        renderApprovalsList(container, items);
      } catch (err) {
        card.querySelectorAll("button").forEach((b) => (b.disabled = false));
        showToast(err.message, "error");
      }
    });
  });
}

async function loadApprovalsPage(container) {
  container.innerHTML =
    '<div class="page-header"><h2>Pending requests</h2>' +
    "<p>Decide your team's leave requests. Approving counts the days against the employee's balance.</p></div>" +
    '<div id="approvals-list"><div class="skeleton"></div><div class="skeleton"></div></div>';
  const list = container.querySelector("#approvals-list");
  try {
    const items = await api("/api/approvals/pending");
    renderApprovalsList(list, items);
  } catch (err) {
    list.innerHTML = '<div class="alert" role="alert">' + esc(err.message) +
      (err.status === 401 ? " Please sign in again." : " Try refreshing the page.") + "</div>";
  }
}

async function initApp() {
  const page = document.getElementById("page");
  try {
    const me = await api("/api/auth/me");
    document.getElementById("user-name").textContent = me.full_name;
    document.getElementById("user-role").textContent = me.role;
  } catch (e) { /* login is delivered by US-1 */ }
  loadApprovalsPage(page);
}

if (typeof window !== "undefined" && document.getElementById("page")) {
  initApp();
}
if (typeof module !== "undefined") {
  module.exports = { renderEmptyState, renderApprovalCard, renderApprovalsList, decideRequest, loadApprovalsPage };
}
