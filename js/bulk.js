/* Bulk & gifting enquiry -> WhatsApp message (no backend needed). */
(function () {
  "use strict";
  const { $, openWhatsApp } = window.KG;
  const form = $("#bulk-form");
  if (!form) return;

  // Earliest date: tomorrow
  const t = new Date(); t.setDate(t.getDate() + 1);
  form.date.min = t.toISOString().slice(0, 10);

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const err = $(".form-error", form);
    const phone = form.phone.value.replace(/\D/g, "");
    if (!form.name.value.trim()) { err.textContent = "Please enter your name."; form.name.focus(); return; }
    if (phone.length < 10) { err.textContent = "Please enter a valid mobile number."; form.phone.focus(); return; }
    if (!form.qty.value || Number(form.qty.value) < 1) { err.textContent = "How many boxes or guests?"; form.qty.focus(); return; }
    err.textContent = "";

    const lines = [
      "*Bulk / gifting enquiry – Kali Ghata website*",
      "",
      "Name: " + form.name.value.trim(),
      "Mobile: " + form.phone.value.trim(),
      "Occasion: " + form.occasion.value,
      "Quantity: " + form.qty.value + " " + form.unit.value,
      form.budget.value ? "Budget per box/plate: ₹" + form.budget.value : "",
      form.date.value ? "Needed on: " + new Date(form.date.value).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "",
      form.details.value.trim() ? "Details: " + form.details.value.trim() : ""
    ].filter(Boolean);
    openWhatsApp(lines.join("\n"));
  });
})();
