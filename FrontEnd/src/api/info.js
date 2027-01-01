import { getApiUrl, readResponse } from "../store/api.js";

export async function fetchCurrentWorkWeek(date) {
  const response = await fetch(
    `${getApiUrl()}/info/getCurrentWorkWeek?date=${encodeURIComponent(date)}`,
  );
  return readResponse(response);
}
