const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function startTyping(element, lines) {
  let line = 0;
  let length = lines[0].length;
  let direction = -1;

  const step = () => {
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

const typed = document.getElementById("tw");
if (typed && !reducedMotion) {
  startTyping(typed, typed.dataset.lines.split("|"));
}

startDots(document.getElementById("grid"));

const copyButton = document.getElementById("copy");
if (copyButton) enableCopy(copyButton);
