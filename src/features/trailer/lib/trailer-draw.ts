import type { TrailerClip, TrailerText } from "@/entities/movie";

export function drawVideoFrame(
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement,
  clip: TrailerClip,
  progress: number,
  W: number,
  H: number
) {
  const zoom = clip.zoomFrom + (clip.zoomTo - clip.zoomFrom) * progress;
  const panX = clip.panFromX + (clip.panToX - clip.panFromX) * progress;
  const panY = clip.panFromY + (clip.panToY - clip.panFromY) * progress;

  const cAspect = W / H;
  const vAspect = video.videoWidth / video.videoHeight;

  let sw: number, sh: number, sx: number, sy: number;
  if (vAspect > cAspect) {
    sh = video.videoHeight;
    sw = sh * cAspect;
    sx = (video.videoWidth - sw) / 2;
    sy = 0;
  } else {
    sw = video.videoWidth;
    sh = sw / cAspect;
    sx = 0;
    sy = (video.videoHeight - sh) / 2;
  }

  sw /= zoom;
  sh /= zoom;
  sx += panX * video.videoWidth;
  sy += panY * video.videoHeight;
  sx = Math.max(0, Math.min(video.videoWidth - sw, sx));
  sy = Math.max(0, Math.min(video.videoHeight - sh, sy));

  ctx.filter = clip.filter;
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, W, H);
  ctx.filter = "none";
}

export function wrapText(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const words = text.split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const test = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(test).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else {
      cur = test;
    }
  }
  if (cur) lines.push(cur);
  return lines;
}

export function drawText(
  ctx: CanvasRenderingContext2D,
  text: TrailerText,
  progress: number,
  W: number,
  H: number
) {
  const fadeIn = 0.15;
  const fadeOut = 0.85;
  let alpha = 1;
  let offsetX = 0;
  let offsetY = 0;
  let scale = 1;
  let visibleChars = text.text.length;

  switch (text.animation) {
    case "fade":
      if (progress < fadeIn) alpha = progress / fadeIn;
      else if (progress > fadeOut) alpha = (1 - progress) / (1 - fadeOut);
      break;
    case "slideUp": {
      const p = Math.min(1, progress / fadeIn);
      const e = 1 - Math.pow(1 - p, 3);
      offsetY = (1 - e) * 40;
      if (progress > fadeOut) alpha = (1 - progress) / (1 - fadeOut);
      break;
    }
    case "zoomIn": {
      const p = Math.min(1, progress / fadeIn);
      const e = 1 - Math.pow(1 - p, 3);
      scale = 0.85 + e * 0.15;
      if (progress > fadeOut) alpha = (1 - progress) / (1 - fadeOut);
      break;
    }
    case "scalePulse":
      scale = 1 + Math.sin(progress * Math.PI * 2) * 0.05;
      break;
    case "typewriter":
      visibleChars = Math.floor(progress * text.text.length * 1.2);
      if (progress < 0.05) alpha = progress / 0.05;
      break;
    case "slideLeft": {
      const p = Math.min(1, progress / fadeIn);
      const e = 1 - Math.pow(1 - p, 3);
      offsetX = (1 - e) * 60;
      if (progress > fadeOut) alpha = (1 - progress) / (1 - fadeOut);
      break;
    }
    case "slideRight": {
      const p = Math.min(1, progress / fadeIn);
      const e = 1 - Math.pow(1 - p, 3);
      offsetX = -(1 - e) * 60;
      if (progress > fadeOut) alpha = (1 - progress) / (1 - fadeOut);
      break;
    }
  }

  const displayText =
    text.animation === "typewriter" ? text.text.slice(0, visibleChars) : text.text;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = text.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.85)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 3;
  ctx.font = `${text.fontWeight} ${text.fontSizePx}px system-ui, -apple-system, sans-serif`;

  const baseY = text.position === "center" ? H / 2 : H * 0.85;

  if (text.position === "center") {
    const maxW = W * 0.85;
    const lines = wrapText(ctx, displayText, maxW);
    const lineH = text.fontSizePx * 1.15;
    const totalH = lines.length * lineH;
    const startY = baseY - totalH / 2 + lineH / 2;

    ctx.translate(W / 2 + offsetX, startY + offsetY);
    ctx.scale(scale, scale);

    lines.forEach((line, i) => {
      ctx.fillText(line, 0, i * lineH);
    });
  } else {
    ctx.translate(W / 2 + offsetX, baseY + offsetY);
    ctx.scale(scale, scale);
    ctx.fillText(displayText, 0, 0);
  }

  ctx.restore();
}

export function drawFreezeFrameOverlay(
  ctx: CanvasRenderingContext2D,
  title: string,
  W: number,
  H: number
) {
  // Darken
  ctx.fillStyle = "rgba(0,0,0,0.45)";
  ctx.fillRect(0, 0, W, H);

  // Title
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.shadowColor = "rgba(0,0,0,0.9)";
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 4;

  const fontSize = Math.min(72, Math.floor(W / 14));
  ctx.font = `800 ${fontSize}px system-ui, -apple-system, sans-serif`;
  const lines = wrapText(ctx, title.toUpperCase(), W * 0.85);
  const lineH = fontSize * 1.15;
  const totalH = lines.length * lineH;
  const startY = H / 2 - totalH / 2 + lineH / 2;

  lines.forEach((line, i) => {
    ctx.fillText(line, W / 2, startY + i * lineH);
  });
  ctx.restore();
}
