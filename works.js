// ===== Page fade between Works / About / Contact =====
document.addEventListener("DOMContentLoaded", function () {
  document.body.classList.add("fade-in");
});

document.querySelectorAll("a.nav-link").forEach(function (link) {
  link.addEventListener("click", function (e) {
    const href = this.getAttribute("href");

    if (href && href.includes(".html")) {
      e.preventDefault();
      document.body.classList.add("fade-out");

      setTimeout(function () {
        window.location.href = href;
      }, 400);
    }
  });
});

// ===== Nav gets a shadow once you scroll =====
const nav = document.querySelector("nav");

window.addEventListener("scroll", function () {
  if (!nav) return;

  if (window.scrollY > 0) {
    nav.classList.add("scrolled");
  } else {
    nav.classList.remove("scrolled");
  }
});

// ===== Floating pixel cursor =====
const cursor = document.querySelector(".cursor");

// Only use the custom cursor on pages that have it, and only with a mouse
if (cursor && window.matchMedia("(pointer: fine)").matches) {
  const cursorImg = cursor.querySelector("img");
  const hoverTargets = "a, button, .project-card, .phone";

  document.body.classList.add("has-custom-cursor");

  // follow the mouse
  document.addEventListener("mousemove", function (e) {
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    cursor.style.opacity = 1;
  });

  // teal cursor over links, cards and the phone
  document.addEventListener("mouseover", function (e) {
    if (e.target.closest(hoverTargets)) {
      cursorImg.src = "images/cursor-teal.png";
    } else {
      cursorImg.src = "images/cursor-pink.png";
    }
  });

  // hide when the mouse leaves the window
  document.addEventListener("mouseleave", function () {
    cursor.style.opacity = 0;
  });
  document.addEventListener("mouseenter", function () {
    cursor.style.opacity = 1;
  });
} else if (cursor) {
  cursor.style.display = "none";   // touch screens: no fake cursor
}


// ===== Smooth section-by-section scrolling (same as TritonRec) =====
const sections = Array.from(document.querySelectorAll(".snap"));

if (sections.length > 1) {
  const DURATION = 900;
  let canScroll = true;
  let lastWheel = 0;

  // which section the top of the screen is in
  function currentIndex() {
    let index = 0;
    sections.forEach((s, i) => {
      if (s.offsetTop <= window.scrollY + 5) index = i;
    });
    return index;
  }

  // is there more of this section to scroll through first?
  function hasMoreInside(index, goingDown) {
    const s = sections[index];
    const viewTop = window.scrollY;
    const viewBottom = viewTop + window.innerHeight;
    return goingDown
      ? s.offsetTop + s.offsetHeight > viewBottom + 5
      : s.offsetTop < viewTop - 5;
  }

  // eased glide to a section
  function goTo(index) {
    index = Math.max(0, Math.min(sections.length - 1, index));
    const start = window.scrollY;
    const distance = sections[index].offsetTop - start;
    let startTime = null;

    function step(time) {
      if (!startTime) startTime = time;
      const p = Math.min((time - startTime) / DURATION, 1);
      const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
      window.scrollTo(0, start + distance * ease);
      if (p < 1) requestAnimationFrame(step);
      else unlockWhenQuiet();
    }
    requestAnimationFrame(step);
  }

  // wait for trackpad momentum to stop before allowing the next glide
  function unlockWhenQuiet() {
    if (performance.now() - lastWheel > 200) canScroll = true;
    else setTimeout(unlockWhenQuiet, 50);
  }

  window.addEventListener("wheel", (e) => {
    lastWheel = performance.now();
    const goingDown = e.deltaY > 0;
    const i = currentIndex();

    if (canScroll && hasMoreInside(i, goingDown)) return;

    e.preventDefault();
    if (!canScroll || Math.abs(e.deltaY) < 5) return;

    canScroll = false;
    goTo(i + (goingDown ? 1 : -1));
  }, { passive: false });

  window.addEventListener("keydown", (e) => {
    const down = ["ArrowDown", "PageDown", " "];
    const up = ["ArrowUp", "PageUp"];
    if (![...down, ...up].includes(e.key) || !canScroll) return;

    const goingDown = down.includes(e.key);
    const i = currentIndex();
    if (hasMoreInside(i, goingDown)) return;

    e.preventDefault();
    canScroll = false;
    lastWheel = performance.now();
    goTo(i + (goingDown ? 1 : -1));
  });

  // fade sections in as they arrive
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.3 });

  sections.forEach((s) => observer.observe(s));
}


