const root = document.documentElement;
const themeButton = document.querySelector(".theme-button");
const themeColor = document.querySelector('meta[name="theme-color"]');
const mobileMenu = document.querySelector(".menu-button");
const navigation = document.querySelector(".site-nav");



const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

function getSavedTheme() {
  try {
    return localStorage.getItem("sanjana-theme");
  } catch {
    return null;
  }
}

function setTheme(theme) {
  const isDark = theme === "dark";
  root.dataset.theme = theme;

  document.querySelectorAll(".router .cover img").forEach((image,index) => {
    image.src = (isDark ? "white-fleet" : "fleet") + index + ".jpg";
  });
  scheduleMotion();
  themeButton.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
  themeButton.title = themeButton.getAttribute("aria-label");
}

// Other tabs and the embedded portfolio preview share this preference.
window.addEventListener("storage", event => {
  if (event.key === "sanjana-theme" || event.key === null) {
    setTheme(getSavedTheme() === "dark" ? "dark" : "light");
  }
});

themeButton.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  try {
    localStorage.setItem("sanjana-theme", theme);
  } catch {
    // The theme is still available for this visit.
  }
});

function setMenu(open) {
  navigation.toggleAttribute("data-open", open);
  mobileMenu.setAttribute("aria-expanded", String(open));
  mobileMenu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  mobileMenu.querySelector("use").setAttribute("href", open ? "#i-close" : "#i-menu");
}

mobileMenu.addEventListener("click", () => setMenu(!navigation.hasAttribute("data-open")));
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.hasAttribute("data-open")) {
    setMenu(false);
    mobileMenu.focus();
  }
});

const scene = document.querySelector(".scene");
function createStars() {
  const sky = document.createElement("div");
  sky.className = "stars";
  for (let i = 0; i < 170; i++) {
    const star = document.createElement("i");
    const x = Math.random();
    const y = Math.random();
    // Leave room for the title and the higher ridge on the right.
    if (y > .79 && x > .83 || y > .28 && x > .26 && x < .74 && i % 3) continue;
    star.style.left = x * 100 + "%";
    star.style.top = y * 100 + "%";
    star.style.opacity = .35 + Math.random() * .65;
    star.style.animationDelay = -Math.random() * 6 + "s";
    sky.append(star);
  }
  scene.querySelector(".night").prepend(sky);
}
createStars();
const hero = document.querySelector(".hero");
const eyes = document.querySelector(".eyes");
const navLinks = [...navigation.querySelectorAll("a")];
const sections = [...document.querySelectorAll("main section[id]")];
let frame = 0;
let glance = [0,0];
let idleTimer;
let pointerX = null;
let pointerY = null;

function renderMotion() {
  frame = 0;
  const eyeBounds = eyes.getBoundingClientRect();
  const visibleSection = innerHeight + scrollY >= root.scrollHeight - 3
    ? sections.at(-1) : sections.findLast(section => section.getBoundingClientRect().top <= 120);
  const progress = Math.min(1, Math.max(0, scrollY / hero.offsetHeight));
  const darkContent = root.dataset.theme === "dark";
  // Ease into black by the time About reaches its navigation offset.
  const t = Math.min(1, progress / .85);
  const fade = darkContent ? t * t * (3 - 2 * t) : progress * .86;
  const color = darkContent ? (fade === 1 ? "#000000" : "#080b1c") : "#cbe7ff";
  if (themeColor.content !== color) themeColor.content = color;
  scene.style.opacity = 1 - fade;
  scene.style.transform = reducedMotion.matches ? "" : "scale(" + (1 + progress * .03) + ")";
  document.querySelector(".site-header").classList.toggle("scrolled", scrollY > 24);
  for (const link of navLinks) {
    if (link.hash === "#" + (visibleSection?.id === "certifications" ? "projects" : visibleSection?.id)) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }

  const canMove = !reducedMotion.matches && pointerX !== null;
  const dx = pointerX - eyeBounds.left - eyeBounds.width / 2;
  const dy = pointerY - eyeBounds.top - eyeBounds.height / 2;
  const distance = Math.max(36, Math.hypot(dx, dy));
  const eyeX = reducedMotion.matches ? 0 : canMove ? 3.9 * dx / distance : glance[0];
  const eyeY = reducedMotion.matches ? 0 : canMove ? 6.4 * dy / distance : glance[1];
  eyes.style.setProperty("--eye-x", eyeX + "px");
  eyes.style.setProperty("--eye-y", eyeY + "px");
}

function scheduleMotion() {
  if (!frame) frame = requestAnimationFrame(renderMotion);
}

window.addEventListener("scroll", scheduleMotion, { passive: true });
window.addEventListener("resize", scheduleMotion);
reducedMotion.addEventListener("change", scheduleMotion);
document.addEventListener("pointermove", (event) => {
  if (event.pointerType !== "mouse" || reducedMotion.matches) return;
  clearTimeout(idleTimer);
  idleTimer = setTimeout(() => {pointerX = pointerY = null; scheduleMotion()}, 1600);
  pointerX = event.clientX;
  pointerY = event.clientY;
  scheduleMotion();
});
document.documentElement.addEventListener("pointerleave", () => {
  pointerX = pointerY = null;
  scheduleMotion();
});
setTheme(getSavedTheme() === "dark" ? "dark" : "light");

for (const card of document.querySelectorAll(".project-card")) {
  const viewport = card.querySelector(".viewport");
  const cover = card.querySelector(".cover");
  const toggle = card.querySelector(".toggle");
  const link = card.querySelector(".small-primary");
  const resize = new ResizeObserver(([entry]) => {
    viewport.style.setProperty("--zoom", entry.contentRect.width / 1360);
  });
  resize.observe(viewport);
  function switchPreview() {
    const portfolio = card.classList.contains("portfolio");
    // Keep the embedded site from opening another copy inside itself.
    if (portfolio && window.self !== window.top) {
      document.getElementById("home").scrollIntoView();
      document.querySelector(".wordmark").focus({preventScroll:true});
      return;
    }
    const opening = !cover.hidden;
    cover.hidden = opening;
    toggle.setAttribute("aria-pressed", String(opening));
    toggle.title = portfolio ? (opening ? "Close portfolio preview" : "Explore this portfolio")
      : (opening ? "Close dashboard" : "Interact with dashboard");
    toggle.setAttribute("aria-label",toggle.title);
    toggle.querySelector("use").setAttribute("href",opening ? "#i-close" : "#i-interact");
    if (opening) {
      const frame = document.createElement("iframe");
      frame.title = link.getAttribute("aria-label");
      frame.src = portfolio ? "?preview=1#home" : link.href;
      viewport.append(frame);
      toggle.focus({preventScroll:true});
    } else {
      viewport.querySelector("iframe").remove();
    }
  }
  cover.addEventListener("click", switchPreview);
  toggle.addEventListener("click", switchPreview);
}


const roles = ["Tech Enthusiast", "Problem Solver", "Data Analyst"];
const title = document.querySelector(".headline");
let roleIndex = 0;
setInterval(() => {
  if (document.hidden || scrollY > hero.offsetHeight || reducedMotion.matches) return;
  title.classList.add("dim");
  setTimeout(() => {
    roleIndex = (roleIndex + 1) % roles.length;
    title.textContent = roles[roleIndex];
    title.classList.remove("dim");
  }, 360);
}, 3400);

const glances = [[-3,1],[3.6,-1],[2,5],[0,0],[-3,-3],[3,2],[0,1]];
let gaze = 0;
function lookAround() {
  if (!reducedMotion.matches && !document.hidden && pointerX === null && scrollY < hero.offsetHeight) {
    glance = glances[gaze++ % glances.length];
    scheduleMotion();
  }
  setTimeout(lookAround, gaze % 3 === 1 ? 330 : 1150);
}
setTimeout(lookAround, 850);

// Cursor coordinates correspond to the controls in the 1360 × 820 captures.
function walkthrough(card, targets) {
  const cover = card.querySelector(".cover");
  const play = card.querySelector(".playback");
  const cursor = cover.querySelector(".pointer");
  const images = cover.querySelectorAll("img");
  const settings = {duration: 10800, iterations: Infinity};
  const tracks = [];
  const path = [];
  const pulse = [];
  const point = ([x,y], offset) => ({
    left: x / 13.6 + "%", top: y / 8.2 + "%", offset, easing: "ease-in-out"
  });
  targets.forEach((target,i) => {
    const click = (i + .54) / 3;
    path.push(point([620,275],i/3), point(target,click-.04),point(target,click+.05),point([620,275],(i+1)/3));
    pulse.push({opacity:0,offset:click-.012},{opacity:1,offset:click},{opacity:0,offset:click+.05});
    if(i<2) {
      const end = click + 1/3;
      tracks.push(images[i+1].animate([
        {opacity:0,offset:0},{opacity:0,offset:click},{opacity:1,offset:click+.014},
        {opacity:1,offset:end},{opacity:0,offset:end+.014},{opacity:0,offset:1}
      ],settings));
    }
  });
  tracks.push(cursor.animate(path,settings));
  tracks.push(cursor.animate([{opacity:0,offset:0},...pulse,{opacity:0,offset:1}],
    {...settings,pseudoElement:"::before"}));
  cursor.style.setProperty("--ring","1");
  let paused = reducedMotion.matches;
  let visible = false;
  function update() {
    play.hidden = cover.hidden;
    play.textContent = paused ? "▶ Play" : "Ⅱ Pause";
    play.setAttribute("aria-label", (paused ? "Play" : "Pause") + " walkthrough");
    cursor.hidden = reducedMotion.matches && paused;
    for(const track of tracks) {
      if(paused || !visible || cover.hidden || document.hidden) track.pause();
      else track.play();
    }
  }
  play.addEventListener("click", () => { paused = !paused; update(); });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    update();
  },{threshold:0.1}).observe(card);
  new MutationObserver(update).observe(cover,{attributes:true,attributeFilter:["hidden"]});
  reducedMotion.addEventListener("change",()=>{ paused = reducedMotion.matches; update() });
  document.addEventListener("visibilitychange",update);
  update();
}
const projects = document.querySelectorAll(".project-card");
walkthrough(projects[0],[[40,195],[40,269],[295,608]]);
walkthrough(projects[1],[[383,409],[186,409],[89,409]]);
walkthrough(projects[2],[[547,44],[804,44],[479,44]]);

const certificates = document.querySelector(".credentials");
const controls = document.querySelector(".cert-controls");
const autoButton = controls.querySelector(".auto");
let rotating = !reducedMotion.matches;
let inView = false;
function setRotation(on) {
  rotating = on;
  autoButton.textContent = on ? "Ⅱ" : "▶";
  autoButton.setAttribute("aria-label",(on ? "Pause" : "Play")+" certificate carousel");
}
function advance(direction) {
  const step = certificates.children[1].offsetLeft - certificates.children[0].offsetLeft;
  const end = Math.round((certificates.scrollWidth-certificates.clientWidth)/step);
  const position = Math.round(certificates.scrollLeft/step);
  const next = (position + direction + end + 1) % (end+1);
  certificates.scrollTo({left:next*step,behavior:reducedMotion.matches?"instant":"smooth"});
}
setRotation(rotating);
autoButton.addEventListener("click",()=>setRotation(!rotating));
for(const [selector,direction] of [[".back",-1],[".next",1]]) {
  controls.querySelector(selector).addEventListener("click",()=>{
    setRotation(false);
    advance(direction);
  });
}
certificates.addEventListener("focusin",()=>setRotation(false));
certificates.addEventListener("pointerdown",()=>setRotation(false));
reducedMotion.addEventListener("change",()=>setRotation(!reducedMotion.matches));
new IntersectionObserver(([entry])=>{inView=entry.isIntersecting}).observe(certificates);
setInterval(()=>{
  if(inView && rotating && !document.hidden && !certificates.matches(":hover")) advance(1);
},4200);


if (location.protocol === "file:") {
  const localPDF = document.createElement("script");
  localPDF.src = "resume.js";
  document.head.append(localPDF);
}

