import { useEffect, useRef } from "react";

const shapes = ["horizontal", "vertical", "square", "edge"] as const;
const barSizes = {
  horizontal: () => [between(24, 110), between(2, 8)],
  vertical: () => [between(2, 7), between(18, 66)],
} as const;

function between(min: number, max: number) {
  return min + Math.random() * (max - min);
}

/** Leave the card's entire content box clear, including the glow around a block. */
function gutterPosition(area: HTMLElement, width: number, height: number) {
  const inner = area.nextElementSibling;
  if (!(inner instanceof HTMLElement)) return;
  const { paddingTop, paddingRight, paddingBottom, paddingLeft } =
    getComputedStyle(inner);
  const clearance = 8;
  const clamp = (value: number, max: number) =>
    Math.min(max, Math.max(0, value));
  const w = area.clientWidth;
  const h = area.clientHeight;
  const top = clamp(inner.offsetTop + parseFloat(paddingTop) - clearance, h);
  const bottom = clamp(
    inner.offsetTop +
      inner.offsetHeight -
      parseFloat(paddingBottom) +
      clearance,
    h,
  );
  const left = clamp(inner.offsetLeft + parseFloat(paddingLeft) - clearance, w);
  const right = clamp(
    inner.offsetLeft + inner.offsetWidth - parseFloat(paddingRight) + clearance,
    w,
  );
  const gutters = [
    { x: 0, y: 0, w, h: top },
    { x: 0, y: bottom, w, h: h - bottom },
    { x: 0, y: top, w: left, h: bottom - top },
    { x: right, y: top, w: w - right, h: bottom - top },
  ].filter((gutter) => gutter.w >= width && gutter.h >= height);
  if (!gutters.length) return;
  const gutter = gutters[Math.floor(Math.random() * gutters.length)];
  return {
    left: `${between(gutter.x, gutter.x + gutter.w - width)}px`,
    top: `${between(gutter.y, gutter.y + gutter.h - height)}px`,
  };
}

export function useCardGlitch(active: boolean) {
  const blockRef = useRef<HTMLSpanElement>(null);
  const edgeRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const block = blockRef.current;
    const edge = edgeRef.current;
    const area = block?.parentElement;
    if (!active || !block || !edge || !area || !block.animate) return;

    let animation: Animation | undefined;
    let timer: number;

    const pulse = () => {
      timer = window.setTimeout(pulse, between(4800, 12500));
      if (document.hidden) return;

      let shape: (typeof shapes)[number] =
        shapes[Math.floor(Math.random() * shapes.length)];
      animation?.cancel();

      let target: HTMLElement | SVGPathElement = block;
      if (shape !== "edge") {
        const size = between(6, 23);
        const [width, height] =
          shape === "square" ? [size, size] : barSizes[shape]();
        const position = gutterPosition(area, width, height);
        if (position) {
          Object.assign(block.style, {
            width: `${width}px`,
            height: `${height}px`,
            ...position,
          });
        } else {
          // A narrow or tightly cropped card still gets the contour glitch.
          shape = "edge";
        }
      }
      block.dataset.shape = shape;
      if (shape === "edge") {
        const length = between(0.035, 0.16);
        edge.style.strokeDasharray = `${length} 1`;
        edge.style.strokeDashoffset = String(-between(0, 1 - length));
        target = edge;
      }

      target.style.setProperty(
        "--edem-glitch-color",
        Math.random() < 0.65
          ? "var(--edem-color-accent-primary)"
          : "var(--edem-color-accent-secondary)",
      );
      animation = target.animate(
        [
          { opacity: 0, offset: 0, easing: "steps(1, end)" },
          { opacity: between(0.4, 0.68), offset: 0.15 },
          { opacity: 0.18, offset: 0.4, easing: "steps(1, end)" },
          { opacity: 0.46, offset: 0.57 },
          { opacity: 0, offset: 1 },
        ],
        { duration: between(150, 390) },
      );
    };
    timer = window.setTimeout(pulse, between(2200, 6800));

    return () => {
      window.clearTimeout(timer);
      animation?.cancel();
      delete block.dataset.shape;
    };
  }, [active]);

  return { blockRef, edgeRef };
}
