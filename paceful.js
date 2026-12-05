// ===== Floating pixel cursor =====
const cursor = document.querySelector(".cursor");

if (cursor && window.matchMedia("(pointer: fine)").matches) {
  const cursorImg = cursor.querySelector("img");
  const hoverTargets = "a, button, .phone, .sketches img";

  document.body.classList.add("has-custom-cursor");

  document.addEventListener("mousemove", (e) => {
    cursor.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    cursor.style.opacity = 1;
  });

  document.addEventListener("mouseover", (e) => {
    cursorImg.src = e.target.closest(hoverTargets)
      ? "images/cursor-teal.png"
      : "images/cursor-pink.png";
  });

  document.addEventListener("mouseleave", () => (cursor.style.opacity = 0));
  document.addEventListener("mouseenter", () => (cursor.style.opacity = 1));
} else if (cursor) {
  cursor.style.display = "none";
}


// ===== Zoom into key moments of the prototype videos =====
// start/end are seconds in the video, spot is where to zoom (left% top%)
const zoomVideos = [
  {
    id: "sapling-video",
    zooms: [
      { start: 4.8, end: 8.6, spot: "50% 55%", scale: 1.5 },   // choosing a sapling
    ],
  },
  {
    id: "lockin-video",
    zooms: [
      { start: 6.5, end: 9.5,  spot: "50% 40%", scale: 1.5 },  // checking off a task
      { start: 13.5, end: 18,  spot: "50% 60%", scale: 1.4 },  // setting the timer
    ],
  },
];

zoomVideos.forEach((item) => {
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


// ===== Smooth section-by-section scrolling =====
const sections = Array.from(document.querySelectorAll(".snap"));

if (sections.length > 1) {
  const DURATION = 900;
  let canScroll = true;
  let lastWheel = 0;

  function currentIndex() {
    let index = 0;
    sections.forEach((s, i) => {
      if (s.offsetTop <= window.scrollY + 5) index = i;
    });
    return index;
  }

  function hasMoreInside(index, goingDown) {
    const s = sections[index];
    const viewTop = window.scrollY;
    const viewBottom = viewTop + window.innerHeight;
    return goingDown
      ? s.offsetTop + s.offsetHeight > viewBottom + 5
      : s.offsetTop < viewTop - 5;
  }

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


  // add a bouncing down arrow to every section except the last
  sections.forEach((section, i) => {
    const isLast = i === sections.length - 1;
    if (!isLast && !section.querySelector(".scroll-hint")) {
      section.insertAdjacentHTML("beforeend", `
        <a href="#" class="scroll-hint" aria-label="Scroll down">
          <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
        </a>`);
    }
  });

  // down arrow → next section, up arrow → back to the top
  document.querySelectorAll(".scroll-hint").forEach((arrow) => {
    arrow.addEventListener("click", (e) => {
      e.preventDefault();
      if (!canScroll) return;
      canScroll = false;
      goTo(arrow.classList.contains("scroll-up") ? 0 : currentIndex() + 1);
    });
  });

  // fade sections in as they arrive
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) entry.target.classList.add("visible");
    });
  }, { threshold: 0.3 });

  sections.forEach((s) => observer.observe(s));
}