import { useState } from "react";
import styles from "./ServiceForm.module.css";
import editorStyles from "./ServicesEditor.module.css";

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

export default function ServiceForm({
  initialService = emptyService,
  submitLabel,
  saving,
  onSubmit,
  onCancel,
}) {
  const [draft, setDraft] = useState(() => ({
    ...emptyService,
    ...initialService,
    mainImage: { ...emptyService.mainImage, ...initialService.mainImage },
    galleryImages: [...(initialService.galleryImages || [])],
  }));
  const [mainImageFile, setMainImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await onSubmit(
      {
        ...draft,
        headline: draft.headline.trim(),
        shortDescription: draft.shortDescription.trim(),
        longDescription: draft.longDescription.trim(),
        price: Number(draft.price),
        time: Number(draft.time),
        extra: draft.extra.trim(),
      },
      { mainImage: mainImageFile, galleryImages: galleryFiles },
    );
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.form_header}>
        <h2>{submitLabel === "Create service" ? "Add service" : "Edit service"}</h2>
        <p>Provide the details customers will see when booking.</p>
      </div>

      <div className={styles.image_section}>
        <div className={styles.main_image}>
          {draft.mainImage?.url && !mainImageFile ? (
            <img src={draft.mainImage.url} alt={`${draft.headline} service`} />
          ) : (
            <div className={styles.image_placeholder}>
              {mainImageFile ? "New main image selected" : "No main image"}
            </div>
          )}
        </div>
        <div className={styles.image_controls}>
          <label className={editorStyles.action_button}>
            Choose main image
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(event) =>
                setMainImageFile(event.target.files?.[0] || null)
              }
            />
          </label>
          {mainImageFile && (
            <span className={styles.file_name}>{mainImageFile.name}</span>
          )}
          {(draft.mainImage?.url || mainImageFile) && (
            <button
              type="button"
              className={styles.text_button}
              onClick={() => {
                setMainImageFile(null);
                updateField("mainImage", { url: "", publicId: "" });
              }}
            >
              Remove main image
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
          <p>Choose existing images to remove, or add new uploads.</p>
        </div>
        <label className={editorStyles.action_button}>
          Add gallery images
          <input
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(event) =>
              setGalleryFiles((current) => [
                ...current,
                ...Array.from(event.target.files || []),
              ])
            }
          />
        </label>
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
            <div className={styles.new_file} key={`${file.name}-${index}`}>
              <span>{file.name}</span>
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
          {draft.galleryImages.length === 0 && galleryFiles.length === 0 && (
            <p className={styles.no_images}>No gallery images selected.</p>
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
