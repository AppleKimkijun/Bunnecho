export function getShareFaceBubbleSize(baseSize: number, frameCount: number, width: number, height: number) {
  const scale = Math.max(0.55, Math.min(width / 1440, height / 900, 1.2));
  return Math.min(
    baseSize * scale * 1.05 * Math.sqrt(Math.max(1, frameCount)),
    304.5 * scale,
    width * 0.45,
    height * 0.45,
  );
}
