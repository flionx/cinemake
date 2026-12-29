"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";
import { startTrailerAudio, stopTrailerAudio } from "../lib/trailer-audio";
import { drawFreezeFrameOverlay, drawText, drawVideoFrame } from "../lib/trailer-draw";
import type { Movie, TrailerClip } from "@/entities/movie";
import type { SupportedLocale } from "@/shared/config/locales";

interface Props {
  movie: Movie;
  locale: SupportedLocale;
}

interface TimedClip extends TrailerClip {
  startMs: number;
  endMs: number;
}

export function TrailerPlayer({ movie }: Props) {
  const [playing, setPlaying] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // poster
  useEffect(() => {
    if (playing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;
    const clip = movie.trailer.clips[0];
    const video = document.createElement("video");
    video.src = clip.file;
    video.muted = true;
    video.playsInline = true;
    video.preload = "auto";
    video.crossOrigin = "anonymous";

    const paint = () => {
      if (cancelled) return;
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      if (video.readyState >= 2) {
        drawVideoFrame(ctx, video, clip, 0, canvas.width, canvas.height);
      }
      drawFreezeFrameOverlay(ctx, movie.title, canvas.width, canvas.height);
    };

    video.addEventListener(
      "loadeddata",
      () => {
        try {
          video.currentTime = clip.sourceStart;
        } catch {}
        video.addEventListener("seeked", paint, { once: true });
        setTimeout(paint, 400);
      },
      { once: true }
    );
    video.addEventListener("error", paint, { once: true });

    return () => {
      cancelled = true;
      video.pause();
      video.src = "";
      video.load();
    };
  }, [playing, movie]);

  // play
  useEffect(() => {
    if (!playing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let cancelled = false;

    let acc = 0;
    const timedClips: TimedClip[] = movie.trailer.clips.map((c) => {
      const startMs = acc;
      const endMs = acc + c.duration * 1000;
      acc = endMs;
      return { ...c, startMs, endMs };
    });

    const videoMap = new Map<string, HTMLVideoElement>();
    const videos: HTMLVideoElement[] = [];
    for (const clip of timedClips) {
      if (!videoMap.has(clip.videoId)) {
        const v = document.createElement("video");
        v.src = clip.file;
        v.muted = true;
        v.playsInline = true;
        v.preload = "auto";
        v.crossOrigin = "anonymous";
        videoMap.set(clip.videoId, v);
        videos.push(v);
      }
    }

    let rafId: number | null = null;

    (async () => {
      await Promise.all(
        videos.map(
          (v) =>
            new Promise<void>((resolve) => {
              if (v.readyState >= 2) return resolve();
              v.addEventListener("loadeddata", () => resolve(), { once: true });
              v.addEventListener("error", () => resolve(), { once: true });
            })
        )
      );
      if (cancelled) return;

      audioCtxRef.current = startTrailerAudio(movie.trailer.audio, movie.trailer.durationMs);

      const startTime = performance.now();
      let curIdx = -1;

      const switchClip = (idx: number) => {
        if (curIdx >= 0) {
          videoMap.get(timedClips[curIdx].videoId)?.pause();
        }
        const clip = timedClips[idx];
        const v = videoMap.get(clip.videoId);
        if (v) {
          try {
            v.currentTime = clip.sourceStart;
          } catch {}
          v.play().catch(() => {});
        }
        curIdx = idx;
      };

      const loop = () => {
        if (cancelled) return;
        const elapsed = performance.now() - startTime;

        if (elapsed >= movie.trailer.durationMs) {
          setPlaying(false);
          return;
        }

        const idx = timedClips.findIndex((c) => elapsed >= c.startMs && elapsed < c.endMs);
        if (idx !== -1 && idx !== curIdx) switchClip(idx);

        ctx.fillStyle = "#000";
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        if (curIdx >= 0) {
          const clip = timedClips[curIdx];
          const v = videoMap.get(clip.videoId);
          const progress = (elapsed - clip.startMs) / (clip.endMs - clip.startMs);
          if (v && v.readyState >= 2) {
            drawVideoFrame(
              ctx,
              v,
              clip,
              Math.min(1, Math.max(0, progress)),
              canvas.width,
              canvas.height
            );
          }

          if (clip.transitionIn === "fade" && clip.transitionMs > 0) {
            const tIn = elapsed - clip.startMs;
            if (tIn < clip.transitionMs) {
              ctx.fillStyle = `rgba(0,0,0,${1 - tIn / clip.transitionMs})`;
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
          }
          const next = timedClips[curIdx + 1];
          if (next && next.transitionIn === "fade" && next.transitionMs > 0) {
            const tLeft = clip.endMs - elapsed;
            if (tLeft < next.transitionMs) {
              ctx.fillStyle = `rgba(0,0,0,${1 - tLeft / next.transitionMs})`;
              ctx.fillRect(0, 0, canvas.width, canvas.height);
            }
          }
        }

        const activeText = movie.trailer.texts.find(
          (t) => elapsed >= t.startMs && elapsed < t.startMs + t.durationMs
        );
        if (activeText) {
          const p = (elapsed - activeText.startMs) / activeText.durationMs;
          drawText(ctx, activeText, p, canvas.width, canvas.height);
        }

        rafId = requestAnimationFrame(loop);
      };

      rafId = requestAnimationFrame(loop);
    })();

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      videos.forEach((v) => {
        v.pause();
        v.src = "";
        v.load();
      });
      stopTrailerAudio(audioCtxRef.current);
      audioCtxRef.current = null;
    };
  }, [playing, movie]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-md bg-black">
      <canvas ref={canvasRef} width={1280} height={720} className="h-full w-full object-cover" />
      {!playing && (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="absolute inset-0 flex items-center justify-center bg-black/0 transition hover:bg-black/20"
        >
          <div className="rounded-full bg-black/60 p-3">
            <Play className="size-5 text-white" fill="currentColor" />
          </div>
        </button>
      )}
    </div>
  );
}
