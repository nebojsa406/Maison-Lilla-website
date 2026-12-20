import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import styles from "./ServiceForm.module.css";
import editorStyles from "./ServicesEditor.module.css";
import { useImagePreviewUrls } from "../../../../components/general/functions/useImagePreviewUrls.js";

const emptyService = {
  headline: "",
  shortDescription: "",
  longDescription: "",
  price: "",
  time: "",
  mainImage: { url: "", publicId: "" },
  galleryImages: [],
  extra: "",
};

function createServiceDraft(initialService) {
  return {
    ...emptyService,
    ...initialService,
    mainImage: { ...emptyService.mainImage, ...initialService.mainImage },
    galleryImages: [...(initialService.galleryImages || [])],
  };
}

export default function ServiceForm({
  initialService = emptyService,
  submitLabel,
  saving,
  onSubmit,
  onCancel,
  onUnsavedChangesChange,
}) {
  const [draft, setDraft] = useState(() => createServiceDraft(initialService));
  const [originalDraft, setOriginalDraft] = useState(() =>
    createServiceDraft(initialService),
  );
  const [mainImageFile, setMainImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const formRef = useRef(null);
  const previewFiles = useMemo(
    () => ({
      main: mainImageFile,
      gallery: galleryFiles,
    }),
    [galleryFiles, mainImageFile],
  );
  const imagePreviews = useImagePreviewUrls(previewFiles);

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  const saveChanges = useCallback(async () => {
    if (saving || !formRef.current?.reportValidity()) return false;
    const submittedService = {
        ...draft,
        headline: draft.headline.trim(),
        shortDescription: draft.shortDescription.trim(),
        longDescription: draft.longDescription.trim(),
        price: Number(draft.price),
        time: Number(draft.time),
        extra: draft.extra.trim(),
      };
    const result = await onSubmit(submittedService, {
      mainImage: mainImageFile,
      galleryImages: galleryFiles,
    });
    if (result) {
      const savedDraft = createServiceDraft(
        result === true ? submittedService : result,
      );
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

  const mainImageUrl = imagePreviews.main || draft.mainImage?.url || "";

  return (
    <form className={styles.form} onSubmit={handleSubmit} ref={formRef}>
      <div className={styles.form_header}>
        <h2>{submitLabel === "Create service" ? "Add service" : "Edit service"}</h2>
        <p>Provide the details customers will see when booking.</p>
      </div>

      <div className={styles.image_section}>
        <div className={styles.main_image}>
          {mainImageUrl ? (
            <img src={mainImageUrl} alt={`${draft.headline} service`} />
          ) : (
            <div className={styles.image_placeholder}>Add a main image</div>
          )}
          <label className={styles.main_image_upload}>
            {mainImageUrl ? "Change image" : "Choose image"}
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
          {mainImageUrl && (
            <button
              type="button"
              className={styles.image_remove}
              aria-label="Remove main service image"
              onClick={() => {
                setMainImageFile(null);
                updateField("mainImage", { url: "", publicId: "" });
              }}
            >
              ×
            </button>
          )}
        </div>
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
            rows={3}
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
            rows={6}
            value={draft.longDescription}
            onChange={(event) =>
              updateField("longDescription", event.target.value)
            }
          />
        </label>
        <label className={styles.full_width}>
          Additional information
          <textarea
            rows={3}
            value={draft.extra}
            onChange={(event) => updateField("extra", event.target.value)}
          />
        </label>
      </div>

      <div className={styles.gallery_section}>
        <div>
          <h3>Gallery images</h3>
          <p>Remove an image with × or add more with +.</p>
        </div>
        <div className={styles.gallery_grid}>
          {draft.galleryImages.map((image, index) => (
            <div
              className={styles.gallery_item}
              key={image.publicId || `${image.url}-${index}`}
            >
              <img src={image.url} alt={`${draft.headline} gallery ${index + 1}`} />
              <button
                type="button"
                aria-label={`Remove gallery image ${index + 1}`}
                onClick={() =>
                  updateField(
                    "galleryImages",
                    draft.galleryImages.filter((_, itemIndex) => itemIndex !== index),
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
              title={file.name}
            >
              <img
                src={imagePreviews.gallery?.[index]}
                alt={`New ${draft.headline} gallery image ${index + 1}`}
              />
              <button
                type="button"
                aria-label={`Remove selected image ${file.name}`}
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
          <label className={styles.gallery_add}>
            <span>+</span>
            <span>Add images</span>
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(event) => {
                setGalleryFiles((current) => [
                  ...current,
                  ...Array.from(event.target.files || []),
                ]);
                event.target.value = "";
              }}
            />
          </label>
          {draft.galleryImages.length === 0 && galleryFiles.length === 0 && (
            <p className={styles.no_images}>No gallery images yet.</p>
          )}
        </div>
      </div>

      <div className={styles.form_actions}>
        {onCancel && (
          <button
            type="button"
            className={editorStyles.action_button}
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className={`${editorStyles.action_button} ${editorStyles.action_button_primary}`}
          disabled={saving}
        >
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
