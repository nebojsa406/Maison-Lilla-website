import { getApiUrl, readResponse } from "../store/api.js";

export async function getTakenTimes(date) {
  return readResponse(
    await fetch(`${getApiUrl()}/appointments/taken-times/${encodeURIComponent(date)}`),
  );
}

export async function postAppointment(body) {
  return readResponse(
    await fetch(`${getApiUrl()}/appointments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
  );
}

export async function getByPhone(phone) {
  return readResponse(
    await fetch(
      `${getApiUrl()}/appointments/phone/${encodeURIComponent(phone)}`,
    ),
  );
}
