import { useEffect, useState } from "react";
import { API_ORIGIN } from "../config";

const SHOW_AFTER_MS = 2500;
const RETRY_MS = 4000;

// The free server sleeps when nobody uses it and needs up to a minute to start.
const WakingBanner = () => {
  const [isWaking, setIsWaking] = useState(false);

  useEffect(() => {
    let stopped = false;
    let retryTimer;
    let failed = false;
    const showTimer = setTimeout(() => setIsWaking(true), SHOW_AFTER_MS);

    const ping = async () => {
      try {
        const response = await fetch(`${API_ORIGIN}/health`);
        if (!response.ok) throw new Error("Not ready");
        if (stopped) return;
        clearTimeout(showTimer);
        setIsWaking(false);
        // The page's own requests failed too, so load it again.
        if (failed) window.location.reload();
      } catch {
        if (stopped) return;
        failed = true;
        retryTimer = setTimeout(ping, RETRY_MS);
      }
    };
    ping();

    return () => {
      stopped = true;
      clearTimeout(showTimer);
      clearTimeout(retryTimer);
    };
  }, []);

  if (!isWaking) return null;

  return (
    <div
      role="status"
      className="fixed top-20 left-4 right-4 sm:right-auto sm:max-w-sm z-[1000] bg-[#050F2A] text-white rounded-2xl shadow-2xl px-5 py-4 flex items-center gap-4"
    >
      <span className="w-6 h-6 shrink-0 rounded-full border-2 border-[#B1A1FF] border-t-transparent animate-spin" />
      <div>
        <p className="font-bold text-sm">The server is waking up</p>
        <p className="text-xs text-gray-300 mt-0.5">
          This can take up to a minute on the first visit.
        </p>
        <p dir="rtl" lang="ar" className="text-xs text-gray-300 mt-1">
          السيرفر بيصحى، ممكن ياخد لحد دقيقة في أول زيارة.
        </p>
      </div>
    </div>
  );
};

export default WakingBanner;
