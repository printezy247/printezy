import { useEffect, useRef, useState } from "react";
import { MotionControl } from "@/components/brand/MotionControl";
import type { Locale } from "@/lib/locale-constants";
import { usePrefersReducedMotion } from "@/lib/use-reduced-motion";

export function MarketingLoop({
  src,
  poster,
  locale,
  className = "",
}: {
  src: string;
  poster: string;
  locale?: Locale;
  className?: string;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const reducedMotion = usePrefersReducedMotion();
  const [playing, setPlaying] = useState(false);
  const [motionOverride, setMotionOverride] = useState<boolean>();

  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || failed) return;
    let visible = typeof IntersectionObserver === "undefined";
    const syncPlayback = () => {
      const motion =
        motionOverride ??
        (!reducedMotion && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
      if (visible && !document.hidden && motion) void video.play().catch(() => {});
      else video.pause();
    };
    const observer =
      typeof IntersectionObserver === "undefined"
        ? undefined
        : new IntersectionObserver(([entry]) => {
            visible = entry.isIntersecting;
            syncPlayback();
          });
    observer?.observe(video);
    syncPlayback();
    document.addEventListener("visibilitychange", syncPlayback);
    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncPlayback);
    };
  }, [failed, reducedMotion, motionOverride]);

  return (
    <div className={`marketing-loop ${className}`}>
      {failed ? (
        <img className="marketing-loop__video" src={poster} alt="" />
      ) : (
        <video
          className="marketing-loop__video"
          ref={videoRef}
          poster={poster}
          preload="none"
          muted
          loop
          playsInline
          aria-hidden="true"
          onError={() => setFailed(true)}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          <source src={src} type="video/mp4" onError={() => setFailed(true)} />
        </video>
      )}
      {!failed && (
        <div className="marketing-loop__control">
          <MotionControl
            locale={locale}
            playing={playing}
            onToggle={() => setMotionOverride(!playing)}
          />
        </div>
      )}
    </div>
  );
}
