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
    <div className={cn("relative aspect-video w-full overflow-hidden rounded-sm bg-graphite", className)} data-testid="hero-youtube">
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
          <img src={poster} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.015]" />
          <span aria-hidden className="absolute inset-0 bg-black/25" />
          <span className="absolute inset-0 flex items-center justify-center">
            <span className="flex items-center gap-3 rounded-md bg-white px-5 py-3.5 font-display text-base font-bold text-graphite shadow-lg transition-transform duration-200 group-hover:-translate-y-0.5">
              <Play className="h-4 w-4 fill-current" aria-hidden />
              {playLabel}
            </span>
          </span>
        </button>
      )}
    </div>
  );
}
