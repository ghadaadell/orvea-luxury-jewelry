import "/js/app.js";

const form = document.querySelector("[data-contact-form]");
form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!form.reportValidity()) return;
  form.querySelector('[role="status"]').dataset.state = "success";
  form.querySelector('[role="status"]').textContent =
    "Thank you. Your demonstration request is complete. No message was sent.";
  form.reset();
});
