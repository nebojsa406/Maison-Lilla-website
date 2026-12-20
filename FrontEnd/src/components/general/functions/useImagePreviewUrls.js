import { useEffect, useState } from "react";

function createPreviewUrls(value, allocatedUrls) {
  if (Array.isArray(value)) {
    return value.map((item) => createPreviewUrls(item, allocatedUrls));
  }
  if (value && typeof value === "object" && !(value instanceof Blob)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        createPreviewUrls(item, allocatedUrls),
      ]),
    );
  }
  if (!value) return "";

  const url = URL.createObjectURL(value);
  allocatedUrls.push(url);
  return url;
}

function createEmptyPreviewUrls(value) {
  if (Array.isArray(value)) return value.map(createEmptyPreviewUrls);
  if (value && typeof value === "object" && !(value instanceof Blob)) {
    return Object.fromEntries(
      Object.entries(value).map(([key, item]) => [
        key,
        createEmptyPreviewUrls(item),
      ]),
    );
  }
  return "";
}

export function useImagePreviewUrls(files) {
  const [previews, setPreviews] = useState(() => createEmptyPreviewUrls(files));

  useEffect(() => {
    const allocatedUrls = [];
    setPreviews(createPreviewUrls(files, allocatedUrls));
    return () => allocatedUrls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  return previews;
}
