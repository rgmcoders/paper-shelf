import { useCallback, useEffect, useRef } from "react";

export default function useSmartPolling(callback, delay = 10000, enabled = true) {
  const savedCallback = useRef(callback);

  useEffect(() => {
    savedCallback.current = callback;
  }, [callback]);

  useEffect(() => {
    if (!enabled) return;

    let intervalId = null;

    const runPoll = () => {
      if (document.visibilityState === "visible") {
        savedCallback.current?.(true);
      }
    };

    const startPolling = () => {
      if (intervalId) clearInterval(intervalId);
      if (document.visibilityState === "visible") {
        intervalId = setInterval(runPoll, delay);
      }
    };

    const stopPolling = () => {
      if (intervalId) {
        clearInterval(intervalId);
        intervalId = null;
      }
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        // Tab par wapas aate hi turant fresh data lao + timer restart karo
        savedCallback.current?.(true);
        startPolling();
      } else {
        // Doosre tab par jaate hi requests band karo
        stopPolling();
      }
    };

    // Initial start
    startPolling();
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      stopPolling();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [delay, enabled]);
}