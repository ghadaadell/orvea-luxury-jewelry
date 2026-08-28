import { showToast } from "/js/app.js";

const form = document.querySelector("[data-login-form]");
const password = document.querySelector("#password");
const toggle = document.querySelector("[data-password-toggle]");
toggle.addEventListener("click", () => {
  const visible = password.type === "text";
  password.type = visible ? "password" : "text";
  toggle.textContent = visible ? "Show" : "Hide";
  toggle.setAttribute("aria-pressed", String(!visible));
});
form.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = form.email;
  const emailError = form.querySelector('[data-error="email"]');
  const passwordError = form.querySelector('[data-error="password"]');
  const message = form.querySelector("[data-login-message]");
  const emailValid = email.validity.valid;
  const passwordValid = password.value.length >= 8;
  emailError.textContent = emailValid ? "" : "Enter a valid email address.";
  passwordError.textContent = passwordValid
    ? ""
    : "Password must contain at least 8 characters.";
  email.setAttribute("aria-invalid", String(!emailValid));
  password.setAttribute("aria-invalid", String(!passwordValid));
  message.textContent = "";
  if (!emailValid || !passwordValid) {
    (emailValid ? password : email).focus();
    return;
  }
  message.dataset.state = "success";
  message.textContent =
    "Demo sign-in successful. No account data was transmitted.";
  showToast("Welcome back to ORVÉA.");
  form.reset();
  password.type = "password";
  toggle.textContent = "Show";
  toggle.setAttribute("aria-pressed", "false");
});
