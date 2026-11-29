import { SERIES_URL, type SeriesInfo } from "@/lib/authors";
import { useEffect, useState } from "react";

/**
 * Loads series.json once on mount. It only adds names and aliases to the series filter, so a
 * failure is not an error: the filter then searches the series names alone.
 */
export function useSeriesInfo() {
  const [seriesInfo, setSeriesInfo] = useState<SeriesInfo[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch(SERIES_URL)
      .then((response) => (response.ok ? response.json() : []))
      .then((data) => {
        if (!cancelled && Array.isArray(data)) setSeriesInfo(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return seriesInfo;
}
