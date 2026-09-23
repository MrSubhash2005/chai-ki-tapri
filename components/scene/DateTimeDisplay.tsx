"use client";

import React, { useState, useEffect } from "react";
import { Clock, Calendar, Sparkles } from "lucide-react";

interface DateTimeDisplayProps {
  onTimeSlotDetected?: (slot: string) => void;
}

export function DateTimeDisplay({ onTimeSlotDetected }: DateTimeDisplayProps) {
  const [timeStr, setTimeStr] = useState<string>("");
  const [dateStr, setDateStr] = useState<string>("");
  const [timeSlot, setTimeSlot] = useState<string>("");

  useEffect(() => {
    const updateDateTime = () => {
      const now = new Date();

      // Format time: 11:47:05 PM
      const formattedTime = now.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });

      // Format date: 23 SEP 2026
      const day = now.getDate();
      const month = now.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
      const year = now.getFullYear();
      const formattedDate = `${day} ${month} ${year}`;

      setTimeStr(formattedTime);
      setDateStr(formattedDate);

      // Determine time slot
      const hours = now.getHours();
      let slot = "main-tapri";
      let label = "दोपहर की चाय (Afternoon)";

      if (hours >= 6 && hours < 11) {
        slot = "morning-tapri";
        label = "सुबह की चाय (Morning)";
      } else if (hours >= 11 && hours < 17) {
        slot = "main-tapri";
        label = "दोपहर की टपरी (Afternoon)";
      } else if (hours >= 17 && hours < 20) {
        slot = "desi-vibes";
        label = "शाम की महफ़िल (Evening)";
      } else if (hours >= 20 || hours < 0) {
        slot = "night-2am";
        label = "रात का सन्नाटा (Night)";
      } else if (hours >= 0 && hours < 6) {
        slot = "night-2am";
        label = "रात के २ बजे की चाय (2 AM)";
      }

      setTimeSlot(label);
      if (onTimeSlotDetected) {
        onTimeSlotDetected(slot);
      }
    };

    updateDateTime();
    const interval = setInterval(updateDateTime, 1000);
    return () => clearInterval(interval);
  }, [onTimeSlotDetected]);

  if (!timeStr) return null;

  return (
    <div className="tapri-glass px-3.5 py-1.5 rounded-full flex items-center gap-2.5 text-xs text-amber-200/90 shadow-tapri border border-amber-500/20 backdrop-blur-md select-none transition-all">
      <div className="flex items-center gap-1.5 font-mono tracking-wider font-semibold text-white">
        <Clock className="w-3.5 h-3.5 text-amber-400" />
        <span>{timeStr}</span>
      </div>
      <span className="text-chai-500 text-[10px]">•</span>
      <div className="flex items-center gap-1.5 text-chai-300 text-[11px] font-medium">
        <Calendar className="w-3 h-3 text-amber-400/80" />
        <span>{dateStr}</span>
      </div>
      <span className="hidden md:inline-block text-chai-500 text-[10px]">•</span>
      <div className="hidden md:flex items-center gap-1 text-[11px] text-amber-400 font-devanagari">
        <Sparkles className="w-3 h-3" />
        <span>{timeSlot}</span>
      </div>
    </div>
  );
}
