import "/js/app.js";
import { initSignatureMist } from "./signature-mist.js";

initSignatureMist();

const form = document.querySelector("[data-newsletter-form]");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  form.querySelector("[data-newsletter-message]").dataset.state = "success";
  form.querySelector("[data-newsletter-message]").textContent =
    "Thank you. This preview does not send or store your email.";
  form.reset();
});

const campaignFilm = document.querySelector(".campaign-film video");
const filmToggle = document.querySelector("[data-film-toggle]");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let filmVisible = false;
let manuallyPaused = false;
const syncFilmControl = () => {
  if (!filmToggle || !campaignFilm) return;
  filmToggle.textContent = campaignFilm.paused ? "Play film" : "Pause film";
  filmToggle.setAttribute(
    "aria-label",
    campaignFilm.paused ? "Play campaign film" : "Pause campaign film",
  );
};
filmToggle?.addEventListener("click", async () => {
  if (campaignFilm.paused) {
    manuallyPaused = false;
    try {
      await campaignFilm.play();
    } catch {
      syncFilmControl();
    }
  } else {
    manuallyPaused = true;
    campaignFilm.pause();
  }
});
campaignFilm?.addEventListener("play", syncFilmControl);
campaignFilm?.addEventListener("pause", syncFilmControl);
// Keep the film dormant below the fold; a manual pause is never overridden.
function syncFilmVisibility() {
  if (!campaignFilm) return;
  if (
    !filmVisible ||
    document.hidden ||
    reducedMotion.matches ||
    manuallyPaused
  ) {
    campaignFilm.pause();
  } else {
    campaignFilm.play().catch(syncFilmControl);
  }
}
if (campaignFilm && "IntersectionObserver" in window) {
  const filmObserver = new IntersectionObserver(
    ([entry]) => {
      filmVisible = entry.isIntersecting;
      syncFilmVisibility();
    },
    { threshold: 0.1 },
  );
  filmObserver.observe(campaignFilm);
}
document.addEventListener("visibilitychange", syncFilmVisibility);
reducedMotion.addEventListener("change", syncFilmVisibility);
syncFilmControl();
