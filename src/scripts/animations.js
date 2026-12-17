const motion = matchMedia("(prefers-reduced-motion: reduce)");
const elements = [...document.querySelectorAll("[data-reveal]")];
let observer;
function revealAll() {
  observer?.disconnect();
  elements.forEach(element => element.classList.remove("reveal-pending"));
}
function setup() {
  if (motion.matches || !("IntersectionObserver" in window)) { revealAll(); return; }
  revealAll();
  observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      entry.target.classList.remove("reveal-pending");
      observer.unobserve(entry.target);
    }
  }, { rootMargin: "0px 0px 80px", threshold: 0 });
  for (const element of elements) {
    // The content visible at page load is never hidden, especially the hero/LCP.
    if (element.getBoundingClientRect().top > innerHeight) {
      element.classList.add("reveal-pending");
      observer.observe(element);
    }
  }
}
setup();
motion.addEventListener("change", setup);
addEventListener("pagehide", revealAll);
addEventListener("pageshow", event => { if (event.persisted) setup(); });
