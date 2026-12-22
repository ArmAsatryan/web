import { useState } from "react";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";

interface VideoFacadeProps {
  youtubeId: string;
  poster: string;
  title: string;
  playLabel: string;
  className?: string;
}

/**
 * Lightweight YouTube embed: shows a poster and loads the player (privacy-enhanced domain)
 * only after the visitor presses play, so the homepage stays fast.
 */
export function VideoFacade({ youtubeId, poster, title, playLabel, className }: VideoFacadeProps) {
  const [playing, setPlaying] = useState(false);
  return (
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-2xl bg-neutral-950", className)} data-testid="hero-youtube">
      {playing ? (
        <iframe
          className="absolute inset-0 h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(youtubeId)}?autoplay=1&rel=0&modestbranding=1&playsinline=1`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          className="group absolute inset-0 h-full w-full text-left"
          aria-label={`${playLabel}: ${title}`}
        >
          <img src={poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.02]" />
          <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-black/10" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-white/95 text-neutral-950 shadow-2xl transition-transform duration-300 group-hover:scale-105 sm:h-24 sm:w-24">
              <Play className="ml-1 h-7 w-7 fill-current" aria-hidden />
            </span>
          </span>
          <span className="absolute bottom-5 left-5 font-display text-sm font-semibold tracking-[0.08em] text-white/90 sm:bottom-7 sm:left-7">
            {playLabel}
          </span>
        </button>
      )}
    </div>
  );
}
