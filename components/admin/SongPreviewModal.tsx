"use client";

import React from "react";
import { X, ExternalLink } from "lucide-react";

interface SongPreviewModalProps {
  song: any;
  onClose: () => void;
}

export function SongPreviewModal({ song, onClose }: SongPreviewModalProps) {
  if (!song) return null;

  const embedUrl =
    song.sourceType === "spotify"
      ? `https://open.spotify.com/embed/track/${song.sourceId}`
      : `https://www.youtube-nocookie.com/embed/${song.sourceId}?autoplay=1`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-chai-900 border border-chai-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-chai-800 flex items-center justify-between bg-chai-950">
          <div className="min-w-0 pr-3">
            <h3 className="font-bold text-amber-200 text-sm truncate">{song.title}</h3>
            <p className="text-[11px] text-chai-400 truncate">{song.artist}</p>
          </div>
          <div className="flex items-center gap-2">
            <a
              href={song.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="text-xs text-amber-400 hover:text-amber-300 inline-flex items-center gap-1"
            >
              <span>Open</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              onClick={onClose}
              className="p-1.5 text-chai-400 hover:text-white rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="aspect-video bg-black">
          {song.sourceType === "audio" ? (
            <div className="w-full h-full flex items-center justify-center p-6">
              <audio controls autoPlay src={song.sourceUrl} className="w-full" />
            </div>
          ) : (
            <iframe
              src={embedUrl}
              title={song.title}
              className="w-full h-full"
              allow="autoplay; encrypted-media"
              allowFullScreen
            />
          )}
        </div>
      </div>
    </div>
  );
}
