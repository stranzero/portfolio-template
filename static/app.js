const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function startTyping(element, lines) {
  let line = 0;
  let length = lines[0].length;
  let direction = -1;

  const step = () => {
    if (!element.isConnected) return;
    length += direction;
    element.textContent = lines[line].slice(0, length);

    let delay = direction > 0 ? 48 : 22;
    if (direction > 0 && length === lines[line].length) {
      direction = -1;
      delay = 2800;
    } else if (direction < 0 && length === 0) {
      line = (line + 1) % lines.length;
      direction = 1;
      delay = 300;
    }
    setTimeout(step, delay);
  };

  setTimeout(step, 3200);
}

function startDots(canvas) {
  const context = canvas.getContext("2d");
  const spacing = 7;
  const dotSize = 2.5;
  const maxOpacity = 0.3;
  let columns = 0;
  let opacities = new Float32Array();

  const paint = () => {
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.fillStyle = "#9db4ff";
    opacities.forEach((opacity, index) => {
      const x = (index % columns) * spacing;
      const y = Math.floor(index / columns) * spacing;
      context.globalAlpha = opacity;
      context.fillRect(x, y, dotSize, dotSize);
    });
  };

  const resize = () => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    const { clientWidth, clientHeight } = canvas;
    canvas.width = clientWidth * ratio;
    canvas.height = clientHeight * ratio;
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    columns = Math.ceil(clientWidth / spacing);
    const count = columns * Math.ceil(clientHeight / spacing);
    opacities = Float32Array.from(
      { length: count },
      () => Math.random() * maxOpacity,
    );
    paint();
  };

  const flicker = () => {
    if (document.hidden || scrollY > canvas.clientHeight) return;
    for (let i = 0; i < opacities.length * 0.03; i++) {
      const index = Math.floor(Math.random() * opacities.length);
      opacities[index] = Math.random() * maxOpacity;
    }
    paint();
  };

  addEventListener("resize", () => {
    if (Math.ceil(canvas.clientWidth / spacing) !== columns) resize();
  });
  resize();
  if (!reducedMotion) setInterval(flicker, 90);
}

function enableCopy(button) {
  const { email } = button.dataset;
  const label = button.textContent;

  button.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(email);
      button.textContent = "Copied";
    } catch {
      button.textContent = email;
    }
    setTimeout(() => (button.textContent = label), 2500);
  });
}

function setUpContent() {
  const typed = document.getElementById("tw");
  if (typed && !reducedMotion)
    startTyping(typed, typed.dataset.lines.split("|"));

  const copyButton = document.getElementById("copy");
  if (copyButton) enableCopy(copyButton);
}

const pages = new Map();

function loadPage(path) {
  if (!pages.has(path)) {
    const request = fetch(path).then((response) => {
      if (!response.ok) throw new Error(response.status);
      return response.text();
    });
    request.catch(() => pages.delete(path));
    pages.set(path, request);
  }
  return pages.get(path);
}

function internalPath(link) {
  if (!link || link.origin !== location.origin || link.hash || link.target)
    return null;
  return link.pathname;
}

function loadLinkedPages() {
  document.querySelectorAll("a[href]").forEach((link) => {
    const path = internalPath(link);
    if (path) loadPage(path).catch(() => {});
  });
}

function showPage(html, scrollPosition) {
  const next = new DOMParser().parseFromString(html, "text/html");
  document.title = next.title;
  document.querySelector(".wrap").className =
    next.querySelector(".wrap").className;
  document
    .querySelector("nav")
    .replaceWith(document.adoptNode(next.querySelector("nav")));
  document
    .querySelector("main")
    .replaceWith(document.adoptNode(next.querySelector("main")));
  scrollTo(0, scrollPosition);
  setUpContent();
  loadLinkedPages();
}

let navigation = 0;

async function goTo(path, scrollPosition, isNew) {
  const current = ++navigation;
  try {
    const html = await loadPage(path);
    if (current !== navigation) return;
    if (isNew) history.pushState({ scroll: 0 }, "", path);
    showPage(html, scrollPosition);
    if (isNew) {
      const main = document.querySelector("main");
      main.tabIndex = -1;
      main.focus({ preventScroll: true });
    }
  } catch {
    location.assign(path);
  }
}

document.addEventListener("click", (event) => {
  if (
    event.defaultPrevented ||
    event.button ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  )
    return;
  const path = internalPath(event.target.closest("a[href]"));
  if (!path) return;
  event.preventDefault();
  if (path === location.pathname) {
    scrollTo(0, 0);
    return;
  }
  history.replaceState({ scroll: scrollY }, "");
  goTo(path, 0, true);
});

addEventListener("popstate", (event) => {
  goTo(location.pathname, event.state?.scroll ?? 0, false);
});

history.scrollRestoration = "manual";
startDots(document.getElementById("grid"));
setUpContent();
if (document.readyState === "complete") loadLinkedPages();
else addEventListener("load", loadLinkedPages);
