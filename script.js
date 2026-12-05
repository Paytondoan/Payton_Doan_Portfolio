// =========================================
// Triton Recreational page script
// =========================================

// ===== Zoom into key moments of the prototype videos =====
const zoomVideos = [
  {
    id: "court-video",
    zooms: [
      { start: 0.2, end: 2.1, spot: "5% 100%", scale: 1.4 },
    ],
  },
  {
    id: "fav-video",
    zooms: [
      { start: 0.2,  end: 1.35, spot: "84% 70%", scale: 1.8 },
      { start: 13.2, end: 15.1, spot: "82% 5%",  scale: 1.8 },
    ],
  },
];

zoomVideos.forEach(function (item) {
  const vid = document.getElementById(item.id);
  if (!vid) return;

  function checkTime() {
    const t = vid.currentTime;
    const active = item.zooms.find((z) => t >= z.start && t < z.end);

    if (active) {
      vid.style.transformOrigin = active.spot;
      vid.style.transform = `scale(${active.scale})`;
    } else {
      vid.style.transform = "scale(1)";
    }
    requestAnimationFrame(checkTime);
  }
  checkTime();
});


// ===== Floating pixel cursor =====
// ===== Floating pixel cursor (computers only, hidden on phones) =====
const cursor = document.querySelector(".cursor");
const hasMouse = window.matchMedia("(pointer: fine)").matches;

if (cursor && hasMouse) {
  const cursorImg = cursor.querySelector("img");
  const hoverTargets = "a, button, .prototype, .video-zoom, .proto-img";

  // uses the same folder as the cursor image in the HTML
  const pinkSrc = cursorImg.getAttribute("src");
  const tealSrc = pinkSrc.replace("cursor-pink", "cursor-teal");

  document.addEventListener("mousemove", (e) => {
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    cursor.style.opacity = 1;
  });

  document.addEventListener("mouseover", (e) => {
    cursorImg.src = e.target.closest(hoverTargets) ? tealSrc : pinkSrc;
  });

  document.addEventListener("mouseleave", () => (cursor.style.opacity = 0));
  document.addEventListener("mouseenter", () => (cursor.style.opacity = 1));
} else if (cursor) {
  cursor.style.display = "none";   // phones and tablets: no fake cursor
}


// ===== Smooth section-by-section scrolling =====
const sections = Array.from(document.querySelectorAll(".snap"));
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

if (sections.length > 1) {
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

  // ===== Bouncing arrows: down on every section, up on the last =====
  sections.forEach((section, i) => {
    if (section.querySelector(".scroll-hint")) return;   // already has one

    const isLast = i === sections.length - 1;
    const down = '<path d="m6 9 6 6 6-6"/>';
    const up = '<path d="m18 15-6-6-6 6"/>';

    section.insertAdjacentHTML("beforeend", `
      <a href="#" class="scroll-hint ${isLast ? "scroll-up" : ""}" aria-label="${isLast ? "Back to top" : "Scroll down"}">
        <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${isLast ? up : down}</svg>
      </a>`);
  });

  document.querySelectorAll(".scroll-hint").forEach((arrow) => {
    arrow.addEventListener("click", (e) => {
      e.preventDefault();
      if (!canScroll) return;
      canScroll = false;
      goTo(arrow.classList.contains("scroll-up") ? 0 : currentIndex() + 1);
    });
  });

  // fade sections in as they arrive (only shows if your CSS has the .visible rules)
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.3 });

  sections.forEach((s) => observer.observe(s));
}