// Navigation — mobile slide-in menu.
// This is the only JS change in the redesign. All search, compare,
// shortlist, and planner logic is untouched.
const toggle = document.querySelector(".nav-toggle");
const links = document.querySelector(".nav-links");

// Pages without a full nav (detail.html) have no toggle — exit early.
if (toggle && links) {
  // Backdrop is created here so no HTML page needs to change its markup.
  const backdrop = document.createElement("div");
  backdrop.className = "nav-backdrop";
  backdrop.hidden = true;
  document.body.appendChild(backdrop);

  const closeMenu = () => {
    links.classList.remove("is-open");
    backdrop.classList.remove("is-visible");
    backdrop.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Open menu");
  };

  const openMenu = () => {
    links.classList.add("is-open");
    backdrop.classList.add("is-visible");
    backdrop.hidden = false;
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
  };

  toggle.addEventListener("click", () => {
    const isOpen = links.classList.contains("is-open");
    if (isOpen) closeMenu();
    else openMenu();
  });

  // Close when the dimmed area is tapped, Escape is pressed,
  // or a link inside the menu is chosen.
  backdrop.addEventListener("click", closeMenu);
  links.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeMenu();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });
}