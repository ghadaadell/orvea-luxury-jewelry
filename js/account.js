import "/js/app.js";

const form = document.querySelector("[data-account-form]");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  const mode = form.dataset.accountForm;
  form.querySelector('[role="status"]').dataset.state = "success";
  form.querySelector('[role="status"]').textContent =
    mode === "register"
      ? "Demo account created successfully. No personal data was transmitted."
      : "If this were a live service, a secure reset link would now be sent.";
  form.reset();
});
