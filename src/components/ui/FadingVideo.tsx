"use client";

import { useEffect, useRef, useCallback } from "react";
import type { VideoConfig } from "@/config/videos";

const FADE_MS = 500;
const FADE_OUT_LEAD = 0.55;

interface FadingVideoProps {
  video: VideoConfig;
  className?: string;
  objectPosition?: string;
}

export default function FadingVideo({
  video,
  className = "",
  objectPosition = "center",
}: FadingVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const rafRef = useRef<number | null>(null);
  const fadingOutRef = useRef(false);

  const fadeTo = useCallback((target: number, duration: number) => {
    const el = videoRef.current;
    if (!el) return;

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    const current = parseFloat(el.style.opacity || "0");
    const start = Number.isFinite(current) ? current : 0;
    const diff = target - start;

    if (Math.abs(diff) < 0.001) {
      el.style.opacity = String(target);
      return;
    }

    let startTime: number | null = null;

    const animate = (timestamp: number) => {
      if (startTime === null) {
        startTime = timestamp;
      }

      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const eased =
        1 - Math.pow(1 - progress, 3);

      el.style.opacity = String(
        start + diff * eased
      );

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;

    let mounted = true;

    el.style.opacity = "0";
    fadingOutRef.current = false;

    const startVideo = async () => {
      if (!mounted) return;

      try {
        await el.play();

        if (mounted) {
          fadeTo(1, FADE_MS);
        }
      } catch (error) {
        console.warn("Petto video autoplay failed:", error);

        // Keep the poster visible if autoplay is blocked.
        el.style.opacity = "0";
      }
    };

    const handleLoadedData = () => {
      startVideo();
    };

    const handleCanPlay = () => {
      startVideo();
    };

    const handleTimeUpdate = () => {
      if (!Number.isFinite(el.duration)) return;

      const remaining =
        el.duration - el.currentTime;

      if (
        remaining <= FADE_OUT_LEAD &&
        remaining > 0 &&
        !fadingOutRef.current
      ) {
        fadingOutRef.current = true;
        fadeTo(0, FADE_MS);
      }
    };

    const handleEnded = () => {
      if (!mounted) return;

      el.style.opacity = "0";
      fadingOutRef.current = false;

      window.setTimeout(() => {
        if (!mounted) return;

        el.currentTime = 0;

        el.play()
          .then(() => {
            fadeTo(1, FADE_MS);
          })
          .catch(() => {});
      }, 100);
    };

    const handleError = () => {
      console.warn(
        "Petto cinematic video failed to load:",
        video.src
      );

      el.style.opacity = "0";
    };

    el.addEventListener(
      "loadeddata",
      handleLoadedData
    );

    el.addEventListener(
      "canplay",
      handleCanPlay
    );

    el.addEventListener(
      "timeupdate",
      handleTimeUpdate
    );

    el.addEventListener(
      "ended",
      handleEnded
    );

    el.addEventListener(
      "error",
      handleError
    );

    if (el.readyState >= 2) {
      startVideo();
    }

    return () => {
      mounted = false;

      el.removeEventListener(
        "loadeddata",
        handleLoadedData
      );

      el.removeEventListener(
        "canplay",
        handleCanPlay
      );

      el.removeEventListener(
        "timeupdate",
        handleTimeUpdate
      );

      el.removeEventListener(
        "ended",
        handleEnded
      );

      el.removeEventListener(
        "error",
        handleError
      );

      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [video.src, fadeTo]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {/* Poster fallback */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={video.poster}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover"
        style={{
          objectPosition,
        }}
      />

      {/* Cinematic video */}
      <video
        ref={videoRef}
        src={video.src}
        muted
        playsInline
        autoPlay
        preload="auto"
        loop={false}
        aria-hidden="true"
        className={`absolute inset-0 w-full h-full object-cover transition-none ${className}`}
        style={{
          opacity: 0,
          objectPosition,
        }}
      />
    </div>
  );
}