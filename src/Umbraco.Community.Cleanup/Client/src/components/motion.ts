export const EASE = "cubic-bezier(0.2, 0, 0.38, 0.9)";

export function hasMotion() {
  return !document.hidden && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function wait(milliseconds: number) {
  return new Promise<void>((resolve) => window.setTimeout(resolve, milliseconds));
}
