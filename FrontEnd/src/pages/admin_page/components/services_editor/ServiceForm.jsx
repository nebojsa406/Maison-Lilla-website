import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./ServiceForm.module.css";
import editorStyles from "./ServicesEditor.module.css";
import { useImagePreviewUrls } from "../../../../components/general/functions/useImagePreviewUrls.js";

function createOffering(service = {}) {
  return {
    _id: service._id,
    _draftKey: service._id || "new-offering",
    headline: service.headline || "",
    shortDescription: service.shortDescription || "",
    longDescription: service.longDescription || "",
    price: service.price ?? "",
    time: service.time ?? "",
    mainImage: { url: "", publicId: "", ...(service.mainImage || {}) },
    galleryImages: [...(service.galleryImages || [])],
  };
}

export default function ServiceForm({
  initialOffering,
  offeringIndex,
  isNew = false,
  saving,
  onSubmit,
  onDelete,
  onUnsavedChangesChange,
}) {
  const [draft, setDraft] = useState(() => createOffering(initialOffering));
  const [originalDraft, setOriginalDraft] = useState(() =>
    createOffering(initialOffering),
  );
  const [mainImageFile, setMainImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const formRef = useRef(null);
  const previewFiles = useMemo(
    () => ({ main: mainImageFile, gallery: galleryFiles }),
    [mainImageFile, galleryFiles],
  );
  const imagePreviews = useImagePreviewUrls(previewFiles);

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  const saveChanges = useCallback(async () => {
    if (saving || !formRef.current?.reportValidity()) return false;
    const { _draftKey, ...service } = draft;
    const submittedOffering = {
      ...service,
      headline: service.headline.trim(),
      shortDescription: service.shortDescription.trim(),
      longDescription: service.longDescription.trim(),
      price: Number(service.price),
      time: Number(service.time),
    };
    const serviceImages = [];
    if (mainImageFile) {
      serviceImages.push({
        fieldName: `services[${offeringIndex}].mainImage`,
        file: mainImageFile,
      });
    }
    galleryFiles.forEach((file) =>
      serviceImages.push({
        fieldName: `services[${offeringIndex}].galleryImages`,
        file,
      }),
    );

    const result = await onSubmit(submittedOffering, { serviceImages });
    if (result && !isNew) {
      const savedOffering = result.services?.[offeringIndex] || submittedOffering;
      const savedDraft = createOffering(savedOffering);
      setDraft(savedDraft);
      setOriginalDraft(savedDraft);
      setMainImageFile(null);
      setGalleryFiles([]);
    }
    return Boolean(result);
  }, [
    draft,
    galleryFiles,
    mainImageFile,
    offeringIndex,
    isNew,
    onSubmit,
    saving,
  ]);

  useEffect(() => {
    const dirty =
      JSON.stringify(draft) !== JSON.stringify(originalDraft) ||
      Boolean(mainImageFile) ||
      galleryFiles.length > 0;
    onUnsavedChangesChange?.({ dirty, saveChanges });
  }, [
    draft,
    galleryFiles,
    mainImageFile,
    onUnsavedChangesChange,
    originalDraft,
    saveChanges,
  ]);

  async function handleSubmit(event) {
    event.preventDefault();
    await saveChanges();
  }

  function handleDelete() {
    onDelete?.(draft);
  }

  const mainImageUrl = imagePreviews.main || draft.mainImage?.url || "";

  return (
    <form className={styles.form} onSubmit={handleSubmit} ref={formRef}>
      <header className={styles.form_header}>
        <h2>{isNew ? "Add service" : "Edit service"}</h2>
        <p>
          {isNew
            ? "Add a bookable service to this existing list."
            : "Update this service in the existing list."}
        </p>
      </header>

      <section className={styles.offering_editor}>
        <div className={styles.offering_image_row}>
          <div className={styles.offering_image}>
            {mainImageUrl ? (
              <img src={mainImageUrl} alt={`${draft.headline} service`} />
            ) : (
              <span>No image</span>
            )}
            {mainImageUrl && (
              <div className={styles.image_actions}>
                <label
                  className={styles.image_action}
                  aria-label="Change service image"
                  title="Change image"
                >
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="m14.7 6.3 3 3M4 20l4.3-.9L19 8.4a2.1 2.1 0 0 0-3-3L5.3 16.1 4 20Z" />
                  </svg>
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(event) => {
                      setMainImageFile(event.target.files?.[0] || null);
                      event.target.value = "";
                    }}
                  />
                </label>
                <button
                  type="button"
                  className={`${styles.image_action} ${styles.image_action_remove}`}
                  aria-label="Remove service image"
                  title="Remove image"
                  onClick={() => {
                    setMainImageFile(null);
                    updateField("mainImage", { url: "", publicId: "" });
                  }}
                >
                  <span aria-hidden="true">×</span>
                </button>
              </div>
            )}
          </div>
          {!mainImageUrl && (
            <label
              className={`${editorStyles.action_button} ${styles.main_image_upload}`}
            >
              Add image
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(event) => {
                  setMainImageFile(event.target.files?.[0] || null);
                  event.target.value = "";
                }}
              />
            </label>
          )}
        </div>

        <div className={styles.field_grid}>
          <label>
            Service name
            <input
              required
              maxLength={120}
              value={draft.headline}
              onChange={(event) => updateField("headline", event.target.value)}
            />
          </label>
          <label>
            Price (€)
            <input
              required
              type="number"
              min="0"
              step="0.01"
              value={draft.price}
              onChange={(event) => updateField("price", event.target.value)}
            />
          </label>
          <label>
            Duration (minutes)
            <input
              required
              type="number"
              min="1"
              step="1"
              value={draft.time}
              onChange={(event) => updateField("time", event.target.value)}
            />
          </label>
          <label className={styles.full_width}>
            Short description
            <textarea
              rows={2}
              maxLength={300}
              value={draft.shortDescription}
              onChange={(event) =>
                updateField("shortDescription", event.target.value)
              }
            />
          </label>
          <label className={styles.full_width}>
            Full description
            <textarea
              rows={3}
              value={draft.longDescription}
              onChange={(event) =>
                updateField("longDescription", event.target.value)
              }
            />
          </label>
        </div>

        <div className={styles.offering_gallery}>
          <div className={styles.gallery_heading}>
            <strong>Service gallery</strong>
            <span>Selected photos upload when you save.</span>
          </div>
          <div className={styles.gallery_grid}>
            {draft.galleryImages.map((image, index) => (
              <div
                className={styles.gallery_item}
                key={image.publicId || `${image.url}-${index}`}
              >
                <img
                  src={image.url}
                  alt={`${draft.headline} image ${index + 1}`}
                />
                <button
                  type="button"
                  aria-label={`Remove ${draft.headline} image ${index + 1}`}
                  onClick={() =>
                    updateField(
                      "galleryImages",
                      draft.galleryImages.filter(
                        (_, imageIndex) => imageIndex !== index,
                      ),
                    )
                  }
                >
                  ×
                </button>
              </div>
            ))}
            {galleryFiles.map((file, index) => (
              <div
                className={styles.gallery_item}
                key={`${file.name}-${file.lastModified}-${index}`}
              >
                <img
                  src={imagePreviews.gallery[index]}
                  alt={`New ${draft.headline} image ${index + 1}`}
                />
                <button
                  type="button"
                  aria-label={`Remove selected ${draft.headline} image ${index + 1}`}
                  onClick={() =>
                    setGalleryFiles((current) =>
                      current.filter((_, fileIndex) => fileIndex !== index),
                    )
                  }
                >
                  ×
                </button>
              </div>
            ))}
            <label
              className={styles.gallery_add}
              aria-label="Choose service gallery photos"
            >
              <span aria-hidden="true">+</span>
              <span>Add photos</span>
              <input
                className={styles.gallery_file_input}
                type="file"
                accept="image/*"
                multiple
                disabled={saving}
                onChange={(event) => {
                  const selectedFiles = Array.from(event.target.files || []);
                  if (selectedFiles.length) {
                    setGalleryFiles((current) => [...current, ...selectedFiles]);
                  }
                  event.target.value = "";
                }}
              />
            </label>
          </div>
        </div>
      </section>

      <div className={styles.form_actions}>
        <button
          type="submit"
          className={`${editorStyles.action_button} ${editorStyles.action_button_primary}`}
          disabled={saving}
        >
          {saving ? "Saving..." : isNew ? "Add service" : "Save changes"}
        </button>
        {!isNew && onDelete && (
          <button
            type="button"
            className={`${editorStyles.action_button} ${editorStyles.action_button_danger}`}
            onClick={handleDelete}
            disabled={saving}
          >
            Remove service
          </button>
        )}
      </div>
    </form>
  );
}
