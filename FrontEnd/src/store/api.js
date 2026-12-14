export const getApiUrl = () =>
  (import.meta.env.VITE_API_URL || "http://localhost:5000").replace(/\/+$/, "");

export async function readResponse(response) {
  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const error = new Error(
      typeof data === "object" && data?.message
        ? data.message
        : `Request failed with status ${response.status}`,
    );
    error.status = response.status;
    throw error;
  }

  return data;
}

export function createAuthenticatedRequest(url, options, accessToken, get) {
  const request = (token) =>
    fetch(url, {
      ...options,
      headers: {
        ...(options.headers || {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });

  return request(accessToken || get().accessToken).then(async (response) => {
    if (response.status !== 401 || !get().authUser) {
      return readResponse(response);
    }

    await get().refreshSession();
    return readResponse(await request(get().accessToken));
  });
}
