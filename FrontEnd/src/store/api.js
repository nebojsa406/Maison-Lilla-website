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
