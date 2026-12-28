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

let draftKeyCounter = 0;

function createOffering(service = {}, index = 0) {
  return {
    headline: service.headline || "",
    shortDescription: service.shortDescription || "",
    longDescription: service.longDescription || "",
    price: service.price ?? "",
    time: service.time ?? "",
    mainImage: { url: "", publicId: "", ...(service.mainImage || {}) },
    galleryImages: [...(service.galleryImages || [])],
    _draftKey: service._id || `offering-${index}`,
  };
}

function createServiceDraft(initial = {}) {
  const legacy = initial.headline ? [initial] : [];
  return {
    title: initial.title || initial.headline || "",
    subTitle: initial.subTitle || initial.shortDescription || "",
    shortDescription: initial.shortDescription || "",
    longDescription: initial.longDescription || "",
    extra: initial.extra || "",
    mainImageUrl: initial.mainImageUrl || initial.mainImage?.url || "",
    mainImagePublicId:
      initial.mainImagePublicId || initial.mainImage?.publicId || "",
    images: [...(initial.images || [])],
    services: (initial.services || legacy).map((service, index) =>
      createOffering(service, index),
    ),
  };
}

export default function ServiceForm({
  initialService = {},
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
  const [offeringFiles, setOfferingFiles] = useState(() =>
    (initialService.services || (initialService.headline ? [initialService] : []))
      .map(() => ({ main: null, gallery: [] })),
  );
  const formRef = useRef(null);
  const previewFiles = useMemo(
    () => ({
      categoryMain: mainImageFile,
      categoryGallery: galleryFiles,
      offerings: offeringFiles.map((files) => files),
    }),
    [galleryFiles, mainImageFile, offeringFiles],
  );
  const imagePreviews = useImagePreviewUrls(previewFiles);

  function updateField(field, value) {
    setDraft((current) => ({ ...current, [field]: value }));
  }

  function updateOffering(index, field, value) {
    setDraft((current) => ({
      ...current,
      services: current.services.map((service, serviceIndex) =>
        serviceIndex === index ? { ...service, [field]: value } : service,
      ),
    }));
  }

  function addOffering() {
    setDraft((current) => ({
      ...current,
      services: [
        ...current.services,
        createOffering({}, `new-${++draftKeyCounter}`),
      ],
    }));
    setOfferingFiles((current) => [...current, { main: null, gallery: [] }]);
  }

  function removeOffering(index) {
    setDraft((current) => ({
      ...current,
      services: current.services.filter((_, serviceIndex) => serviceIndex !== index),
    }));
    setOfferingFiles((current) =>
      current.filter((_, serviceIndex) => serviceIndex !== index),
    );
  }

  const saveChanges = useCallback(async () => {
    if (saving || !formRef.current?.reportValidity()) return false;
    const submittedService = {
      ...draft,
      title: draft.title.trim(),
      subTitle: draft.subTitle.trim(),
      shortDescription: draft.shortDescription.trim(),
      longDescription: draft.longDescription.trim(),
      extra: draft.extra.trim(),
      services: draft.services.map(({ _draftKey, ...service }) => ({
        ...service,
        headline: service.headline.trim(),
        shortDescription: service.shortDescription.trim(),
        longDescription: service.longDescription.trim(),
        price: Number(service.price),
        time: Number(service.time),
      })),
    };
    const serviceImages = [];
    offeringFiles.forEach((files, index) => {
      if (files.main) {
        serviceImages.push({
          fieldName: `services[${index}].mainImage`,
          file: files.main,
        });
      }
      files.gallery.forEach((file) =>
        serviceImages.push({
          fieldName: `services[${index}].galleryImages`,
          file,
        }),
      );
    });
    const result = await onSubmit(submittedService, {
      mainImage: mainImageFile,
      galleryImages: galleryFiles,
      serviceImages,
    });
    if (result) {
      const savedDraft = createServiceDraft(
        result === true ? submittedService : result,
      );
      setDraft(savedDraft);
      setOriginalDraft(savedDraft);
      setMainImageFile(null);
      setGalleryFiles([]);
      setOfferingFiles(savedDraft.services.map(() => ({ main: null, gallery: [] })));
    }
    return Boolean(result);
  }, [draft, galleryFiles, mainImageFile, offeringFiles, onSubmit, saving]);

  useEffect(() => {
    const dirty =
      JSON.stringify(draft) !== JSON.stringify(originalDraft) ||
      Boolean(mainImageFile) ||
      galleryFiles.length > 0 ||
      offeringFiles.some((files) => files.main || files.gallery.length > 0);
    onUnsavedChangesChange?.({ dirty, saveChanges });
  }, [
    draft,
    galleryFiles,
    mainImageFile,
    offeringFiles,
    onUnsavedChangesChange,
    originalDraft,
    saveChanges,
  ]);

  async function handleSubmit(event) {
    event.preventDefault();
    await saveChanges();
  }

  const categoryImageUrl =
    imagePreviews.categoryMain || draft.mainImageUrl || "";

  return (
    <form className={styles.form} onSubmit={handleSubmit} ref={formRef}>
      <div className={styles.form_header}>
        <h2>{submitLabel === "Create service" ? "Add service collection" : "Edit service collection"}</h2>
        <p>Manage the collection details and the individual services customers can book.</p>
      </div>

      <section className={styles.category_image_section}>
        <div className={styles.main_image}>
          {categoryImageUrl ? (
            <img src={categoryImageUrl} alt={`${draft.title} collection`} />
          ) : (
            <div className={styles.image_placeholder}>Add a collection image</div>
          )}
          <label className={styles.main_image_upload}>
            {categoryImageUrl ? "Change image" : "Choose image"}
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
          {categoryImageUrl && (
            <button
              type="button"
              className={styles.image_remove}
              aria-label="Remove collection image"
              onClick={() => {
                setMainImageFile(null);
                updateField("mainImageUrl", "");
                updateField("mainImagePublicId", "");
              }}
            >
              ×
            </button>
          )}
        </div>
      </section>

      <div className={styles.field_grid}>
        <label>
          Collection title
          <input required maxLength={120} value={draft.title}
            onChange={(event) => updateField("title", event.target.value)} />
        </label>
        <label>
          Subtitle
          <input required maxLength={180} value={draft.subTitle}
            onChange={(event) => updateField("subTitle", event.target.value)} />
        </label>
        <label className={styles.full_width}>
          Short description
          <textarea required rows={3} maxLength={300} value={draft.shortDescription}
            onChange={(event) => updateField("shortDescription", event.target.value)} />
        </label>
        <label className={styles.full_width}>
          Full description
          <textarea required rows={5} value={draft.longDescription}
            onChange={(event) => updateField("longDescription", event.target.value)} />
        </label>
        <label className={styles.full_width}>
          Additional information
          <textarea rows={3} value={draft.extra}
            onChange={(event) => updateField("extra", event.target.value)} />
        </label>
      </div>

      <section className={styles.gallery_section}>
        <div>
          <h3>Collection gallery</h3>
          <p>Images that represent this service collection.</p>
        </div>
        <div className={styles.gallery_grid}>
          {draft.images.map((image, index) => (
            <div className={styles.gallery_item} key={image.publicId || `${image.url}-${index}`}>
              <img src={image.url} alt={`${draft.title} collection ${index + 1}`} />
              <button type="button" aria-label={`Remove collection image ${index + 1}`}
                onClick={() => updateField("images", draft.images.filter((_, i) => i !== index))}>×</button>
            </div>
          ))}
          {galleryFiles.map((file, index) => (
            <div className={styles.gallery_item} key={`${file.name}-${file.lastModified}-${index}`}>
              <img src={imagePreviews.categoryGallery[index]} alt={`New collection image ${index + 1}`} />
              <button type="button" aria-label={`Remove selected collection image ${index + 1}`}
                onClick={() => setGalleryFiles((current) => current.filter((_, i) => i !== index))}>×</button>
            </div>
          ))}
          <label className={styles.gallery_add}>
            <span>+</span><span>Add images</span>
            <input type="file" accept="image/*" multiple hidden
              onChange={(event) => {
                setGalleryFiles((current) => [...current, ...Array.from(event.target.files || [])]);
                event.target.value = "";
              }} />
          </label>
        </div>
      </section>

      <section className={styles.offerings_section}>
        <div className={styles.offerings_header}>
          <div>
            <h3>Bookable services</h3>
            <p>Each service has its own price, duration, and optional images.</p>
          </div>
          <button type="button" className={editorStyles.action_button} onClick={addOffering}>
            Add service
          </button>
        </div>
        {draft.services.map((service, index) => {
          const offeringPreview = imagePreviews.offerings[index] || {};
          const offeringMainUrl = offeringPreview.main || service.mainImage?.url || "";
          return (
            <fieldset className={styles.offering_editor} key={service._draftKey}>
              <legend>Service {index + 1}</legend>
              <button type="button" className={styles.remove_offering}
                aria-label={`Remove ${service.headline || `service ${index + 1}`}`}
                onClick={() => removeOffering(index)}>Remove</button>
              <div className={styles.offering_image_row}>
                <div className={styles.offering_image}>
                  {offeringMainUrl
                    ? <img src={offeringMainUrl} alt={`${service.headline} service`} />
                    : <span>No service image</span>}
                </div>
                <label className={editorStyles.action_button}>
                  {offeringMainUrl ? "Change image" : "Add image"}
                  <input type="file" accept="image/*" hidden
                    onChange={(event) => {
                      const file = event.target.files?.[0] || null;
                      setOfferingFiles((current) => current.map((item, i) =>
                        i === index ? { ...item, main: file } : item));
                      event.target.value = "";
                    }} />
                </label>
                {offeringMainUrl && (
                  <button type="button" className={editorStyles.action_button}
                    onClick={() => {
                      updateOffering(index, "mainImage", { url: "", publicId: "" });
                      setOfferingFiles((current) => current.map((item, i) =>
                        i === index ? { ...item, main: null } : item));
                    }}>Remove image</button>
                )}
              </div>
              <div className={styles.field_grid}>
                <label>Service name
                  <input required maxLength={120} value={service.headline}
                    onChange={(event) => updateOffering(index, "headline", event.target.value)} />
                </label>
                <label>Price (€)
                  <input required type="number" min="0" step="0.01" value={service.price}
                    onChange={(event) => updateOffering(index, "price", event.target.value)} />
                </label>
                <label>Duration (minutes)
                  <input required type="number" min="1" step="1" value={service.time}
                    onChange={(event) => updateOffering(index, "time", event.target.value)} />
                </label>
                <label className={styles.full_width}>Short description
                  <textarea rows={2} maxLength={300} value={service.shortDescription}
                    onChange={(event) => updateOffering(index, "shortDescription", event.target.value)} />
                </label>
                <label className={styles.full_width}>Full description
                  <textarea rows={3} value={service.longDescription}
                    onChange={(event) => updateOffering(index, "longDescription", event.target.value)} />
                </label>
              </div>
              <div className={styles.offering_gallery}>
                <strong>Service gallery</strong>
                <div className={styles.gallery_grid}>
                  {service.galleryImages.map((image, imageIndex) => (
                    <div className={styles.gallery_item} key={image.publicId || `${image.url}-${imageIndex}`}>
                      <img src={image.url} alt={`${service.headline} image ${imageIndex + 1}`} />
                      <button type="button" aria-label={`Remove ${service.headline} image ${imageIndex + 1}`}
                        onClick={() => updateOffering(index, "galleryImages",
                          service.galleryImages.filter((_, i) => i !== imageIndex))}>×</button>
                    </div>
                  ))}
                  {(offeringPreview.gallery || []).map((url, fileIndex) => (
                    <div className={styles.gallery_item} key={`new-${fileIndex}`}>
                      <img src={url} alt={`New ${service.headline} image ${fileIndex + 1}`} />
                      <button type="button" aria-label={`Remove selected ${service.headline} image ${fileIndex + 1}`}
                        onClick={() => setOfferingFiles((current) => current.map((item, i) =>
                          i === index ? { ...item, gallery: item.gallery.filter((_, j) => j !== fileIndex) } : item))}>×</button>
                    </div>
                  ))}
                  <label className={styles.gallery_add}>
                    <span>+</span><span>Add images</span>
                    <input type="file" accept="image/*" multiple hidden
                      onChange={(event) => {
                        const selected = Array.from(event.target.files || []);
                        setOfferingFiles((current) => current.map((item, i) =>
                          i === index ? { ...item, gallery: [...item.gallery, ...selected] } : item));
                        event.target.value = "";
                      }} />
                  </label>
                </div>
              </div>
            </fieldset>
          );
        })}
      </section>

      <div className={styles.form_actions}>
        {onCancel && (
          <button type="button" className={editorStyles.action_button}
            onClick={onCancel} disabled={saving}>Cancel</button>
        )}
        <button type="submit"
          className={`${editorStyles.action_button} ${editorStyles.action_button_primary}`}
          disabled={saving}>
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
