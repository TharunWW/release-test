/* Apply-for-leave page. Pure helpers are exported for tests. */
(function (root) {
  function countWorkingDays(start, end) {
    var s = new Date(start + "T00:00:00Z");
    var e = new Date(end + "T00:00:00Z");
    if (isNaN(s) || isNaN(e) || e < s) return 0;
    var n = 0;
    for (var d = new Date(s); d <= e; d.setUTCDate(d.getUTCDate() + 1)) {
      var wd = d.getUTCDay();
      if (wd !== 0 && wd !== 6) n++;
    }
    return n;
  }

  function validateForm(v) {
    var errors = {};
    if (!v.start_date) errors.start_date = "Start date is required";
    if (!v.end_date) errors.end_date = "End date is required";
    if (!v.reason || !v.reason.trim()) errors.reason = "Reason is required";
    if (v.start_date && v.end_date && v.end_date < v.start_date) {
      errors.end_date = "End date must be on or after the start date";
    }
    return errors;
  }

  function toastMessage(request) {
    return "Request submitted: " + request.days + " working day" + (request.days === 1 ? "" : "s") + " · " + request.status;
  }

  var api = { countWorkingDays: countWorkingDays, validateForm: validateForm, toastMessage: toastMessage };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;

  var form = document.getElementById("leave-form");
  if (!form) return;
  var fields = ["start_date", "end_date", "reason"];
  var token = localStorage.getItem("token") || "demo-token";

  function field(name) {
    return document.getElementById(name);
  }

  function values() {
    return {
      start_date: field("start_date").value,
      end_date: field("end_date").value,
      reason: field("reason").value
    };
  }

  function showErrors(errors) {
    fields.forEach(function (f) {
      document.getElementById(f + "-error").textContent = errors[f] || "";
      field(f).setAttribute("aria-invalid", errors[f] ? "true" : "false");
    });
  }

  function toast(text, isError) {
    var el = document.createElement("div");
    el.className = "toast" + (isError ? " toast-error" : "");
    el.textContent = text;
    document.getElementById("toasts").appendChild(el);
    setTimeout(function () { el.remove(); }, 4000);
  }

  function updateSummary() {
    var v = values();
    var box = document.getElementById("days-summary");
    if (v.start_date && v.end_date && v.end_date >= v.start_date) {
      var n = countWorkingDays(v.start_date, v.end_date);
      box.textContent = "📅 " + n + " working day" + (n === 1 ? "" : "s") + " will be requested";
      box.hidden = false;
    } else {
      box.hidden = true;
    }
  }

  ["start_date", "end_date"].forEach(function (f) { field(f).addEventListener("change", updateSummary); });
  fields.forEach(function (f) {
    field(f).addEventListener("blur", function () { showErrors(validateForm(values())); });
  });
  form.addEventListener("reset", function () {
    showErrors({});
    document.getElementById("form-error").hidden = true;
    document.getElementById("days-summary").hidden = true;
  });

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    var banner = document.getElementById("form-error");
    banner.hidden = true;
    var errors = validateForm(values());
    showErrors(errors);
    if (Object.keys(errors).length) return;
    var btn = document.getElementById("submit-btn");
    btn.disabled = true;
    fetch("/api/leave", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify(values())
    })
      .then(function (res) { return res.json().then(function (body) { return { ok: res.ok, body: body }; }); })
      .then(function (r) {
        if (r.ok) {
          toast(toastMessage(r.body), false);
          form.reset();
          return;
        }
        var detail = r.body.detail;
        if (typeof detail === "object" && detail) {
          showErrors(detail);
          if (detail.balance) { banner.textContent = "⚠️ " + detail.balance; banner.hidden = false; }
        } else {
          banner.textContent = "⚠️ " + (detail || "Something went wrong. Please try again.");
          banner.hidden = false;
        }
      })
      .catch(function () {
        toast("Could not reach the server. Check your connection and retry.", true);
      })
      .then(function () { btn.disabled = false; });
  });
})(typeof window !== "undefined" ? window : this);
