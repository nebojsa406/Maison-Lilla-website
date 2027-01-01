import { useEffect, useState } from "react";
import { fetchCurrentWorkWeek } from "../api/info.js";
import { getLocalDateString } from "../components/general/functions/generalFunctions.js";

export default function useCurrentWorkWeek() {
  const [result, setResult] = useState({
    workWeek: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let active = true;

    fetchCurrentWorkWeek(getLocalDateString())
      .then((workWeek) => {
        if (active) setResult({ workWeek, loading: false, error: null });
      })
      .catch((error) => {
        if (active) {
          setResult({
            workWeek: null,
            loading: false,
            error: error.message || "Failed to load working hours",
          });
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return result;
}
