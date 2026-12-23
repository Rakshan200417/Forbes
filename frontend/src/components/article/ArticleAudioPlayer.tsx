"use client";

import React, { useState, useEffect, useRef } from "react";
import { Play, Pause, RotateCcw, RotateCw, Volume2, VolumeX } from "lucide-react";

interface ArticleAudioPlayerProps {
  title: string;
  contentHtml: string;
  readTime?: string;
}

const SPEEDS = [1, 1.25, 1.5, 2];

export default function ArticleAudioPlayer({
  title,
  contentHtml,
  readTime = "4 min read",
}: ArticleAudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [speedIdx, setSpeedIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const estMinutes = Math.max(1, parseInt(readTime, 10) || 4);
  const totalSeconds = estMinutes * 60;
  const elapsedSeconds = Math.floor((progress / 100) * totalSeconds);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${String(s).padStart(2, "0")}`;
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const stopPlayback = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  };

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
      return;
    }

    const plainText = `${title}. ${contentHtml.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim()}`;
    setIsPlaying(true);

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(plainText.slice(0, 4000));
      utterance.rate = SPEEDS[speedIdx];
      utterance.volume = isMuted ? 0 : 1;
      utterance.onend = () => {
        setProgress(100);
        setIsPlaying(false);
        if (timerRef.current) clearInterval(timerRef.current);
      };
      window.speechSynthesis.speak(utterance);
    }

    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          stopPlayback();
          return 100;
        }
        return Math.min(100, prev + (100 / totalSeconds) * SPEEDS[speedIdx]);
      });
    }, 1000);
  };

  const handleSkip = (deltaSeconds: number) => {
    const deltaPct = (deltaSeconds / totalSeconds) * 100;
    setProgress((prev) => Math.max(0, Math.min(100, prev + deltaPct)));
  };

  return (
    <div id="article-audio-player" className="my-5">
      <div className="border border-[#E5E5E5] rounded-[4px] bg-white px-5 py-4 shadow-[0_1px_2px_rgba(0,0,0,0.03)]">
        <p className="text-[13px] font-medium text-[#181716] truncate mb-3">
          {title}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => handleSkip(-10)}
              aria-label="Rewind 10 seconds"
              className="text-[#333333] hover:text-[#181716] p-1"
              title="Rewind 10s"
            >
              <RotateCcw className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={handleTogglePlay}
              aria-label={isPlaying ? "Pause audio" : "Listen to article"}
              className="w-10 h-10 rounded-full bg-[#333333] hover:bg-[#181716] text-white flex items-center justify-center transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleSkip(10)}
              aria-label="Forward 10 seconds"
              className="text-[#333333] hover:text-[#181716] p-1"
              title="Forward 10s"
            >
              <RotateCw className="w-[18px] h-[18px]" />
            </button>

            <button
              type="button"
              onClick={() => setSpeedIdx((prev) => (prev + 1) % SPEEDS.length)}
              className="text-[12px] font-semibold text-[#333333] hover:text-[#181716] px-2 py-1 rounded hover:bg-[#F4F4F4]"
              title="Playback speed"
            >
              {SPEEDS[speedIdx]}x
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              aria-label={isMuted ? "Unmute" : "Mute"}
              className="text-[#333333] hover:text-[#181716] p-1"
            >
              {isMuted ? (
                <VolumeX className="w-[18px] h-[18px]" />
              ) : (
                <Volume2 className="w-[18px] h-[18px]" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-3 flex-1 min-w-[140px] max-w-[320px]">
            <div className="flex-1 h-1 bg-[#E5E5E5] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#181716] transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="text-[12px] text-[#555555] font-mono whitespace-nowrap">
              {formatTime(elapsedSeconds)} / {formatTime(totalSeconds)}
            </span>
          </div>
        </div>
      </div>

      <p className="text-[11px] text-[#6F6F6F] mt-2">
        This audio experience reads the article aloud using your browser voice engine.
      </p>
    </div>
  );
}
