import { getApiUrl, readResponse } from "../store/api.js";

export async function getServices() {
  return readResponse(await fetch(`${getApiUrl()}/services`));
}
