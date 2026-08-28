// Paint the decorative mist once per size, only when near the viewport.
export const MIST_MAX_ALPHA = 0.2;
const WHITE = [244, 240, 233];
const clamp = (value) => Math.max(0, Math.min(1, value));
const smooth = (low, high, value) => {
  const t = clamp((value - low) / (high - low));
  return t * t * (3 - 2 * t);
};
const mix = (a, b, amount) => a + (b - a) * amount;

function hash(x, y) {
  let value = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ 9137;
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967295;
}

function noise(x, y) {
  const ix = Math.floor(x),
    iy = Math.floor(y);
  const fx = smooth(0, 1, x - ix),
    fy = smooth(0, 1, y - iy);
  return mix(
    mix(hash(ix, iy), hash(ix + 1, iy), fx),
    mix(hash(ix, iy + 1), hash(ix + 1, iy + 1), fx),
    fy,
  );
}

export function mistResolution(width, height) {
  if (
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  )
    return null;
  const scale = Math.min(0.5, 720 / width, 560 / height);
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

export function createMistPixels(width, height) {
  if (
    !Number.isInteger(width) ||
    !Number.isInteger(height) ||
    width < 1 ||
    height < 1 ||
    width > 720 ||
    height > 560
  ) {
    throw new RangeError("Mist resolution must be within 720 × 560 pixels.");
  }
  const pixels = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y++) {
    const v = y / Math.max(1, height - 1);
    const edge = smooth(0.02, 0.16, v) * (1 - smooth(0.8, 0.98, v));
    for (let x = 0; x < width; x++) {
      const u = x / Math.max(1, width - 1);
      const warp = noise(u * 3 + 11, v * 4 + 7);
      const body = noise(u * 5 + warp * 1.7, v * 7 + warp);
      const detail = noise(u * 14 + warp * 2, v * 18 + body * 2);
      const grain = noise(u * 31 + 8, v * 37 + 3);
      const cloud = body * 0.64 + detail * 0.28 + grain * 0.08;
      const upper = 0.32 + Math.sin(u * 7.5) * 0.055 + (warp - 0.5) * 0.11;
      const lower = 0.67 - Math.sin(u * 5.5 + 0.7) * 0.085 + (body - 0.5) * 0.1;
      const ribbon =
        Math.exp(-(((v - upper) / 0.12) ** 2)) +
        0.8 * Math.exp(-(((v - lower) / 0.15) ** 2));
      const density =
        Math.min(MIST_MAX_ALPHA, ribbon * (0.025 + cloud * cloud * 0.26)) *
        edge;
      const i = (y * width + x) * 4;
      pixels[i] = WHITE[0];
      pixels[i + 1] = WHITE[1];
      pixels[i + 2] = WHITE[2];
      pixels[i + 3] = Math.round(density * 255);
    }
  }
  return pixels;
}

export function initSignatureMist() {
  const canvas = document.querySelector("[data-signature-mist]");
  if (!canvas) return;
  const section = canvas.closest(".preview-products");
  const context = canvas.getContext?.("2d");
  if (!section || !context) return; // The restrained CSS mist remains as fallback.
  let frame = 0,
    previousSize = "",
    visible = false;

  const paint = () => {
    frame = 0;
    if (!visible) return;
    const size = mistResolution(section.clientWidth, section.clientHeight);
    if (!size) return;
    const key = `${size.width}:${size.height}`;
    if (key === previousSize) return;
    const pixels = createMistPixels(size.width, size.height);
    const image = context.createImageData(size.width, size.height);
    image.data.set(pixels);
    canvas.width = size.width;
    canvas.height = size.height;
    context.putImageData(image, 0, 0);
    canvas.dataset.ready = "true";
    previousSize = key;
  };
  const schedule = () => {
    if (frame || !visible) return;
    frame = requestAnimationFrame(paint);
  };
  const resize =
    typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
  resize?.observe(section);
  if (typeof IntersectionObserver === "function") {
    const intersection = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        visible = true;
        schedule();
        intersection.disconnect();
      },
      { rootMargin: "240px" },
    );
    intersection.observe(section);
  } else {
    visible = true;
    schedule();
  }
}
