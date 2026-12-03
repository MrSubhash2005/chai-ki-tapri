"use client";

import React from "react";
import { X, Github, Linkedin, Mail, Globe, Heart, Coffee } from "lucide-react";

interface DeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
  developer?: {
    name?: string;
    role?: string;
    bio?: string;
    avatarUrl?: string;
    github?: string;
    linkedin?: string;
    email?: string;
    portfolio?: string;
  };
  footerText?: string;
}

export function DeveloperModal({
  isOpen,
  onClose,
  developer,
  footerText,
}: DeveloperModalProps) {
  if (!isOpen) return null;

  const devInfo = {
    name: developer?.name || "Subhash Mourya",
    role: developer?.role || "Software Architect & Tapri Enthusiast",
    bio:
      developer?.bio ||
      "Crafting digital spaces that evoke nostalgia, culture, and human connection. Built with love for cutting chai, retro melodies, and late-night coding sukoon.",
    avatarUrl: developer?.avatarUrl || "/branding/tapri-icon.png",
    github: developer?.github || "https://github.com/MrSubhash2005",
    linkedin: developer?.linkedin || "https://www.linkedin.com/in/subhashm2005/",
    email: developer?.email || "contact@chaikitapri.in",
    portfolio: developer?.portfolio || "https://chaikitapri.in",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-chai-900 border border-chai-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative select-none">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-chai-400 hover:text-white p-1 rounded-lg"
          aria-label="Close developer dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-20 h-20 rounded-2xl bg-chai-950 border border-amber-500/30 p-2 flex items-center justify-center shadow-bulb mb-4">
            {devInfo.avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={devInfo.avatarUrl}
                alt={devInfo.name}
                className="w-full h-full object-contain"
              />
            ) : (
              <Coffee className="w-8 h-8 text-amber-300" />
            )}
          </div>

          <h3 className="font-bold text-lg text-amber-200">{devInfo.name}</h3>
          <p className="text-xs text-amber-400/90 font-medium mt-0.5">{devInfo.role}</p>

          <p className="text-xs text-chai-300 mt-4 leading-relaxed font-devanagari px-2">
            &ldquo;{devInfo.bio}&rdquo;
          </p>

          <div className="flex items-center gap-3 mt-6">
            {devInfo.github && (
              <a
                href={devInfo.github}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-chai-950 border border-chai-800 text-chai-300 hover:text-white hover:border-amber-500 transition"
                title="GitHub"
              >
                <Github className="w-4 h-4" />
              </a>
            )}
            {devInfo.linkedin && (
              <a
                href={devInfo.linkedin}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-chai-950 border border-chai-800 text-chai-300 hover:text-white hover:border-amber-500 transition"
                title="LinkedIn"
              >
                <Linkedin className="w-4 h-4" />
              </a>
            )}
            {devInfo.email && (
              <a
                href={`mailto:${devInfo.email}`}
                className="p-2.5 rounded-xl bg-chai-950 border border-chai-800 text-chai-300 hover:text-white hover:border-amber-500 transition"
                title="Email"
              >
                <Mail className="w-4 h-4" />
              </a>
            )}
            {devInfo.portfolio && (
              <a
                href={devInfo.portfolio}
                target="_blank"
                rel="noreferrer"
                className="p-2.5 rounded-xl bg-chai-950 border border-chai-800 text-chai-300 hover:text-white hover:border-amber-500 transition"
                title="Portfolio"
              >
                <Globe className="w-4 h-4" />
              </a>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-chai-800/80 w-full text-center space-y-1">
            <p className="text-[11px] text-chai-400 flex items-center justify-center gap-1">
              <span>Made with</span>
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
              <span>over endless cutting chais in India</span>
            </p>
            {footerText && (
              <p className="text-[10px] text-chai-500">{footerText}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
