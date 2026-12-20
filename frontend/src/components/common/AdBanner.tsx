import React from "react";

interface AdBannerProps {
  variant?: "top-leaderboard" | "mid-leaderboard" | "in-feed";
  slotLabel?: string;
}

export default function AdBanner({
  variant = "mid-leaderboard",
  slotLabel = "970 × 250",
}: AdBannerProps) {
  const heightClass =
    variant === "top-leaderboard"
      ? "min-h-[180px] sm:min-h-[240px]"
      : variant === "in-feed"
      ? "min-h-[120px] sm:min-h-[150px]"
      : "min-h-[140px] sm:min-h-[190px]";

  return (
    <section className="w-full py-5 bg-white">
      <div className="max-w-[1280px] 2xl:max-w-[1380px] mx-auto px-4 sm:px-6 flex flex-col items-center">
        <span className="text-[10px] font-medium tracking-[0.1em] uppercase text-[#767676] mb-2">
          ADVERTISEMENT
        </span>
        <div
          className={`w-full ${
            variant === "top-leaderboard" ? "max-w-[1280px]" : "max-w-[970px]"
          } ${heightClass} bg-[#F7F7F7] border border-dashed border-[#D9D9D9] flex flex-col items-center justify-center text-center px-6 py-4`}
        >
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8A8A8A]">
            Ad Slot Ready ({slotLabel})
          </p>
          <p className="text-[12px] text-[#A0A0A0] mt-1">
            Managed dynamically from Admin → Manage Ads
          </p>
        </div>
      </div>
    </section>
  );
}
