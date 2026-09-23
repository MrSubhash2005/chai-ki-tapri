"use client";

import React from "react";
import { X, Github, Linkedin, Mail, Globe, Heart, Coffee } from "lucide-react";

interface DeveloperModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function DeveloperModal({ isOpen, onClose }: DeveloperModalProps) {
  if (!isOpen) return null;

  const devInfo = {
    name: "Aman Sharma",
    role: "Full-Stack Software Architect & Tapri Enthusiast",
    bio: "Crafting digital spaces that evoke nostalgia, culture, and human connection. Built with love for cutting chai, retro melodies, and late-night coding sukoon.",
    github: "https://github.com/developer",
    linkedin: "https://linkedin.com/in/developer",
    email: "contact@chaikitapri.in",
    portfolio: "https://chaikitapri.in",
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="bg-chai-900 border border-chai-800 rounded-2xl w-full max-w-md p-6 shadow-2xl relative select-none">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-chai-400 hover:text-white p-1 rounded-lg"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center text-white shadow-bulb mb-4">
            <Coffee className="w-8 h-8" />
          </div>

          <h3 className="font-bold text-lg text-amber-200">{devInfo.name}</h3>
          <p className="text-xs text-amber-400/90 font-medium mt-0.5">{devInfo.role}</p>

          <p className="text-xs text-chai-300 mt-4 leading-relaxed font-devanagari px-2">
            "{devInfo.bio}"
          </p>

          <div className="flex items-center gap-3 mt-6">
            <a
              href={devInfo.github}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 rounded-xl bg-chai-950 border border-chai-800 text-chai-300 hover:text-white hover:border-amber-500 transition"
              title="GitHub"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href={devInfo.linkedin}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 rounded-xl bg-chai-950 border border-chai-800 text-chai-300 hover:text-white hover:border-amber-500 transition"
              title="LinkedIn"
            >
              <Linkedin className="w-4 h-4" />
            </a>
            <a
              href={`mailto:${devInfo.email}`}
              className="p-2.5 rounded-xl bg-chai-950 border border-chai-800 text-chai-300 hover:text-white hover:border-amber-500 transition"
              title="Email"
            >
              <Mail className="w-4 h-4" />
            </a>
            <a
              href={devInfo.portfolio}
              target="_blank"
              rel="noreferrer"
              className="p-2.5 rounded-xl bg-chai-950 border border-chai-800 text-chai-300 hover:text-white hover:border-amber-500 transition"
              title="Portfolio"
            >
              <Globe className="w-4 h-4" />
            </a>
          </div>

          <div className="mt-6 pt-4 border-t border-chai-800/80 w-full text-center">
            <p className="text-[11px] text-chai-400 flex items-center justify-center gap-1">
              <span>Made with</span>
              <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
              <span>over endless cutting chais in India</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
