import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import styles from "./ServiceListForm.module.css";
import editorStyles from "./ServicesEditor.module.css";
import { useImagePreviewUrls } from "../../../../components/general/functions/useImagePreviewUrls.js";

function createDetailsDraft(service = {}) {
  return {
    title: service.title || "",
    subTitle: service.subTitle || "",
    shortDescription: service.shortDescription || "",
    longDescription: service.longDescription || "",
    mainImageUrl: service.mainImageUrl || "",
    mainImagePublicId: service.mainImagePublicId || "",
    images: [...(service.images || [])],
  };
}

export default function ServiceListForm({
  initialServiceList,
  saving,
  onSubmit,
  onUnsavedChangesChange,
}) {
  const [draft, setDraft] = useState(() => createDetailsDraft(initialServiceList));
  const [originalDraft, setOriginalDraft] = useState(() =>
    createDetailsDraft(initialServiceList),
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
    const serviceImages = [];
    if (mainImageFile) {
      serviceImages.push({ fieldName: "mainImage", file: mainImageFile });
    }
    galleryFiles.forEach((file) =>
      serviceImages.push({ fieldName: "categoryImages", file }),
    );

    const result = await onSubmit(draft, { serviceImages });
    if (result) {
      const savedDraft = createDetailsDraft(result);
      setDraft(savedDraft);
      setOriginalDraft(savedDraft);
      setMainImageFile(null);
      setGalleryFiles([]);
    }
    return Boolean(result);
  }, [draft, galleryFiles, mainImageFile, onSubmit, saving]);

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

  const mainImageUrl = imagePreviews.main || draft.mainImageUrl;

  return (
    <form className={styles.form} onSubmit={handleSubmit} ref={formRef}>
      <header className={styles.header}>
        <h2>Edit service list details</h2>
        <p>Update the category information shown across the services page.</p>
      </header>

      <section className={styles.editor}>
        <div className={styles.image_row}>
          <div className={styles.main_image}>
            {mainImageUrl ? (
              <img src={mainImageUrl} alt={`${draft.title} category`} />
            ) : (
              <span>No image</span>
            )}
          </div>
          <label className={editorStyles.action_button}>
            {mainImageUrl ? "Change image" : "Add main image"}
            <input
              type="file"
              accept="image/*"
              hidden
              disabled={saving}
              onChange={(event) => {
                setMainImageFile(event.target.files?.[0] || null);
                event.target.value = "";
              }}
            />
          </label>
          {mainImageUrl && (
            <button
              type="button"
              className={styles.remove_image}
              onClick={() => {
                setMainImageFile(null);
                updateField("mainImageUrl", "");
                updateField("mainImagePublicId", "");
              }}
              disabled={saving}
            >
              Remove image
            </button>
          )}
        </div>

        <div className={styles.fields}>
          <label>
            Title
            <input
              required
              maxLength={120}
              value={draft.title}
              onChange={(event) => updateField("title", event.target.value)}
            />
          </label>
          <label>
            Subtitle
            <input
              required
              maxLength={180}
              value={draft.subTitle}
              onChange={(event) => updateField("subTitle", event.target.value)}
            />
          </label>
          <label className={styles.full_width}>
            Short description
            <textarea
              required
              rows={2}
              maxLength={500}
              value={draft.shortDescription}
              onChange={(event) =>
                updateField("shortDescription", event.target.value)
              }
            />
          </label>
          <label className={styles.full_width}>
            Full description
            <textarea
              required
              rows={4}
              value={draft.longDescription}
              onChange={(event) =>
                updateField("longDescription", event.target.value)
              }
            />
          </label>
        </div>

        <div className={styles.gallery}>
          <div className={styles.gallery_heading}>
            <strong>Service list gallery</strong>
            <span>Selected photos upload when you save.</span>
          </div>
          <div className={styles.gallery_grid}>
            {draft.images.map((image, index) => (
              <div
                className={styles.gallery_item}
                key={image.publicId || `${image.url}-${index}`}
              >
                <img src={image.url} alt={`${draft.title} photo ${index + 1}`} />
                <button
                  type="button"
                  aria-label={`Remove ${draft.title} photo ${index + 1}`}
                  onClick={() =>
                    updateField(
                      "images",
                      draft.images.filter(
                        (_, imageIndex) => imageIndex !== index,
                      ),
                    )
                  }
                  disabled={saving}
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
                  alt={`New ${draft.title} photo ${index + 1}`}
                />
                <button
                  type="button"
                  aria-label={`Remove selected ${draft.title} photo ${index + 1}`}
                  onClick={() =>
                    setGalleryFiles((current) =>
                      current.filter((_, fileIndex) => fileIndex !== index),
                    )
                  }
                  disabled={saving}
                >
                  ×
                </button>
              </div>
            ))}
            <label className={styles.gallery_add}>
              <span aria-hidden="true">+</span>
              <span>Add photos</span>
              <input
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

      <div className={styles.actions}>
        <button
          type="submit"
          className={`${editorStyles.action_button} ${editorStyles.action_button_primary}`}
          disabled={saving}
        >
          {saving ? "Saving..." : "Save list details"}
        </button>
      </div>
    </form>
  );
}
