import { lazy, Suspense, useEffect, useRef, useState } from "react";
import type { Locale } from "@/lib/locale-constants";

const GoldenMascot = lazy(() =>
  import("./GoldenMascot").then((module) => ({ default: module.GoldenMascot })),
);
const poster = "/assets/3d/mascot-poster-light.webp";

export function MascotStage({ locale }: { locale: Locale }) {
  const stage = useRef<HTMLDivElement>(null);
  const [nearViewport, setNearViewport] = useState(false);
  const fallback = (
    <img className="golden-mascot__poster" src={poster} alt="" loading="lazy" decoding="async" />
  );

  useEffect(() => {
    const element = stage.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setNearViewport(true);
      },
      { rootMargin: "160px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-features__mascot" ref={stage}>
      {nearViewport ? (
        <Suspense fallback={fallback}>
          <GoldenMascot label="EzyMap ALGO" framing="stage" locale={locale} />
        </Suspense>
      ) : (
        fallback
      )}
    </div>
  );
}
