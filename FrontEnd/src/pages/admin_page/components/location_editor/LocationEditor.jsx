import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import styles from "./LocationEditor.module.css";
import { useDataStore } from "../../../../store/useDataStore";
import { useImagePreviewUrls } from "../../../../components/general/functions/useImagePreviewUrls.js";

const emptyLocation = {
  title: "",
  subTitle: "",
  shortDescription: "",
  longDescription: "",
  location: {
    street: "",
    city: "",
    postal: "",
    mapLink: "",
  },
  mainImageUrl: "",
  mainImagePublicId: "",
  images: [],
  section: [],
  extra: "",
};

function cloneLocation(location) {
  if (!location) return structuredClone(emptyLocation);
  return {
    ...structuredClone(emptyLocation),
    ...structuredClone(location),
    location: {
      ...emptyLocation.location,
      ...(location.location || {}),
    },
  };
}

function getMainImage(location) {
  return location?.mainImageUrl || "";
}

function getSectionMainImage(section) {
  return section?.mainImageUrl || "";
}

export default function LocationEditor({ onUnsavedChangesChange }) {
  const {
    authUser,
    authReady,
    authLoading,
    authError,
    loginUser,
    refreshSession,
    logoutUser,
    locations,
    selectedLocation,
    locationsLoading,
    locationsError,
    fetchLocations,
    fetchLocationById,
    createLocation,
    updateLocation,
    removeLocationImage,
    setSelectedLocation,
  } = useDataStore();

  const [draft, setDraft] = useState(cloneLocation(emptyLocation));
  const [savedDraft, setSavedDraft] = useState(() => cloneLocation(emptyLocation));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(null);
  const [mainImageFile, setMainImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [sectionMainFiles, setSectionMainFiles] = useState({});
  const [sectionGalleryFiles, setSectionGalleryFiles] = useState({});
  const previewFiles = useMemo(
    () => ({
      main: mainImageFile,
      gallery: galleryFiles,
      sectionMain: sectionMainFiles,
      sectionGallery: sectionGalleryFiles,
    }),
    [
      galleryFiles,
      mainImageFile,
      sectionGalleryFiles,
      sectionMainFiles,
    ],
  );
  const imagePreviews = useImagePreviewUrls(previewFiles);

  useEffect(() => {
    refreshSession().catch((error) => {
      toast.error(error.message);
    });
  }, [refreshSession]);

  useEffect(() => {
    fetchLocations().catch((error) => {
      toast.error(error.message);
    });
  }, [fetchLocations]);

  useEffect(() => {
    if (locationsError) toast.error(locationsError);
  }, [locationsError]);

  useEffect(() => {
    if (!selectedLocation && locations.length) {
      fetchLocationById(locations[0]._id).catch((error) => {
        toast.error(error.message);
      });
    }
  }, [
    fetchLocationById,
    locations,
    selectedLocation,
  ]);

  useEffect(() => {
    const nextDraft = cloneLocation(selectedLocation);
    setDraft(nextDraft);
    setSavedDraft(nextDraft);
  }, [selectedLocation]);

  const updateField = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const updateLocationField = (field, value) => {
    setDraft((current) => ({
      ...current,
      location: { ...current.location, [field]: value },
    }));
  };

  const updateSection = (index, field, value) => {
    setDraft((current) => ({
      ...current,
      section: current.section.map((section, sectionIndex) =>
        sectionIndex === index
          ? { ...section, [field]: value }
          : section,
      ),
    }));
  };

  const saveLocation = useCallback(async () => {
    try {
      const files = {
        mainImage: mainImageFile || undefined,
        images: galleryFiles,
        sectionMainImages: sectionMainFiles,
        sectionImages: sectionGalleryFiles,
      };

      const saved = draft._id
        ? await updateLocation(draft._id, draft, files)
        : await createLocation(draft, files);

      setSavedDraft(cloneLocation(saved));
      setSelectedLocation(saved);
      setMainImageFile(null);
      setGalleryFiles([]);
      setSectionMainFiles({});
      setSectionGalleryFiles({});
      toast.success(draft._id ? "Location updated" : "Location created");
      return true;
    } catch (error) {
      toast.error(error.message);
      return false;
    }
  }, [
    createLocation,
    draft,
    galleryFiles,
    mainImageFile,
    sectionGalleryFiles,
    sectionMainFiles,
    setSelectedLocation,
    updateLocation,
  ]);

  const discardChanges = useCallback(() => {
    setDraft(cloneLocation(savedDraft));
    setMainImageFile(null);
    setGalleryFiles([]);
    setSectionMainFiles({});
    setSectionGalleryFiles({});
  }, [savedDraft]);

  const isDirty =
    JSON.stringify(draft) !== JSON.stringify(savedDraft) ||
    Boolean(
      mainImageFile ||
        galleryFiles.length ||
        Object.keys(sectionMainFiles).length ||
        Object.keys(sectionGalleryFiles).length,
    );

  useEffect(() => {
    onUnsavedChangesChange?.({
      dirty: isDirty,
      saveChanges: saveLocation,
      discardChanges,
    });
  }, [
    discardChanges,
    isDirty,
    onUnsavedChangesChange,
    saveLocation,
  ]);

  const addSection = () => {
    setDraft((current) => ({
      ...current,
      section: [
        ...current.section,
        {
          title: "New section",
          subTitle: "",
          shortDescription: "",
          longDescription: "",
          mainImageUrl: "",
          mainImagePublicId: "",
          images: [],
          extra: "",
        },
      ],
    }));
  };

  const removeSection = (index) => {
    setDraft((current) => ({
      ...current,
      section: current.section.filter((_, sectionIndex) => sectionIndex !== index),
    }));
    setSelectedSectionIndex(null);
  };

  const removeImage = async (imageType, publicId, sectionIndex) => {
    if (!draft._id) return;
    try {
      await removeLocationImage(
        draft._id,
        imageType,
        publicId,
        sectionIndex,
      );
      toast.success("Image removed");
    } catch (error) {
      toast.error(error.message);
    }
  };

  const selectMainImage = (event) => {
    setMainImageFile(event.target.files?.[0] || null);
    event.target.value = "";
  };

  const selectGalleryFiles = (event) => {
    setGalleryFiles((current) => [
      ...current,
      ...Array.from(event.target.files || []),
    ]);
    event.target.value = "";
  };

  const removeGalleryFile = (index) => {
    setGalleryFiles((current) =>
      current.filter((_file, fileIndex) => fileIndex !== index),
    );
  };

  const selectSectionMainImage = (index, event) => {
    const file = event.target.files?.[0] || null;
    setSectionMainFiles((current) => ({ ...current, [index]: file }));
    event.target.value = "";
  };

  const selectSectionGalleryFiles = (index, event) => {
    setSectionGalleryFiles((current) => ({
      ...current,
      [index]: [
        ...(current[index] || []),
        ...Array.from(event.target.files || []),
      ],
    }));
    event.target.value = "";
  };

  const removeSectionGalleryFile = (sectionIndex, fileIndex) => {
    setSectionGalleryFiles((current) => ({
      ...current,
      [sectionIndex]: (current[sectionIndex] || []).filter(
        (_file, index) => index !== fileIndex,
      ),
    }));
  };

  const clearMainImage = () => {
    setMainImageFile(null);
    updateField("mainImageUrl", "");
    updateField("mainImagePublicId", "");
  };

  const clearSectionMainImage = (index) => {
    setSectionMainFiles((current) => {
      const next = { ...current };
      delete next[index];
      return next;
    });
    updateSection(index, "mainImageUrl", "");
    updateSection(index, "mainImagePublicId", "");
  };

  const submitLogin = async (event) => {
    event.preventDefault();
    try {
      const user = await loginUser(email, password);
      if (user.role !== "admin") {
        await logoutUser();
        toast.error("Administrator access is required");
        return;
      }
      setPassword("");
    } catch (error) {
      toast.error(error.message);
    }
  };

  if (!authReady) {
    return (
      <div className={styles.editor}>
        <p>Checking administrator session...</p>
      </div>
    );
  }

  if (!authUser || authUser.role !== "admin") {
    return (
      <div className={styles.editor}>
        <h1>ADMIN SIGN IN</h1>
        <form className={styles.main_info_container} onSubmit={submitLogin}>
          <div className={styles.short_info_container}>
            <label htmlFor="location-admin-email">Email</label>
            <input
              id="location-admin-email"
              className={styles.short_info}
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
            <label htmlFor="location-admin-password">Password</label>
            <input
              id="location-admin-password"
              className={styles.short_info}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
            {authError && <p role="alert">{authError}</p>}
            <button
              type="submit"
              className={`${styles.btn} ${styles.btn_primary}`}
              disabled={authLoading}
            >
              {authLoading ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const mainImageUrl = imagePreviews.main || getMainImage(draft);

  return (
    <div className={styles.editor}>
      <h1>Manage location</h1>
      {locationsLoading && <p>Loading locations...</p>}
      {locationsError && <p>{locationsError}</p>}

      <div className={styles.info_container}>
        <h2>Main location</h2>
        <MainInfoEdit
          draft={draft}
          updateField={updateField}
          updateLocationField={updateLocationField}
          saveLocation={saveLocation}
          mainImageUrl={mainImageUrl}
          galleryPreviewUrls={imagePreviews.gallery}
          selectMainImage={selectMainImage}
          selectGalleryFiles={selectGalleryFiles}
          removeGalleryFile={removeGalleryFile}
          galleryFiles={galleryFiles}
          removeImage={removeImage}
          clearMainImage={clearMainImage}
          hasMainImage={Boolean(mainImageUrl || mainImageFile)}
          locationsLoading={locationsLoading}
        />

        <h2>Location sections</h2>
        {selectedSectionIndex === null ? (
          <>
            <div className={styles.section_selector}>
              {(draft.section || []).map((section, index) => (
                <button
                  type="button"
                  key={`${section.title}-${index}`}
                  className={styles.section_btn}
                  onClick={() => setSelectedSectionIndex(index)}
                >
                  {imagePreviews.sectionMain?.[index] ||
                  getSectionMainImage(section) ? (
                    <img
                      className={styles.img}
                      src={
                        imagePreviews.sectionMain?.[index] ||
                        getSectionMainImage(section)
                      }
                      alt={section.title || "Section"}
                    />
                  ) : (
                    <div className={styles.section_placeholder}>No image</div>
                  )}
                  <h2>{section.title || "Untitled section"}</h2>
                </button>
              ))}
            </div>
            <button type="button" className={styles.btn} onClick={addSection}>
              Add section
            </button>
          </>
        ) : (
          <SectionEdit
            section={draft.section[selectedSectionIndex]}
            sectionIndex={selectedSectionIndex}
            updateSection={updateSection}
            setSelectedSectionIndex={setSelectedSectionIndex}
            removeSection={removeSection}
            saveLocation={saveLocation}
            selectSectionMainImage={selectSectionMainImage}
            selectSectionGalleryFiles={selectSectionGalleryFiles}
            sectionMainPreviewUrls={imagePreviews.sectionMain || {}}
            sectionGalleryFiles={sectionGalleryFiles}
            sectionGalleryPreviewUrls={imagePreviews.sectionGallery || {}}
            removeSectionGalleryFile={removeSectionGalleryFile}
            removeImage={removeImage}
            clearSectionMainImage={clearSectionMainImage}
            locationsLoading={locationsLoading}
            isPersisted={Boolean(draft._id)}
          />
        )}
      </div>

    </div>
  );
}

function ImageTile({ src, alt, onRemove, removeLabel }) {
  return (
    <div className={styles.image_tile}>
      <img className={styles.img} src={src} alt={alt} />
      <button
        type="button"
        className={styles.image_remove}
        aria-label={removeLabel}
        onClick={onRemove}
      >
        ×
      </button>
    </div>
  );
}

function MainInfoEdit({
  draft,
  updateField,
  updateLocationField,
  saveLocation,
  mainImageUrl,
  galleryPreviewUrls,
  selectMainImage,
  selectGalleryFiles,
  removeGalleryFile,
  galleryFiles,
  removeImage,
  clearMainImage,
  hasMainImage,
  locationsLoading,
}) {
  return (
    <div className={styles.main_info_container}>
      <div className={styles.main_img_info_container}>
        <div className={styles.main_img}>
          {mainImageUrl ? (
            <img
              className={styles.img}
              src={mainImageUrl}
              alt="Main location"
            />
          ) : (
            <div className={styles.image_placeholder}>No main image</div>
          )}
          <label className={styles.main_img_upload}>
            {mainImageUrl ? "Change image" : "Add main image"}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={selectMainImage}
            />
          </label>
          {hasMainImage && (
            <button
              type="button"
              className={styles.image_remove}
              aria-label="Remove main location image"
              onClick={clearMainImage}
            >
              ×
            </button>
          )}
        </div>

        <div className={styles.sub_imgs_container}>
          {(draft.images || []).map((image, index) => (
            <ImageTile
              key={image.publicId || `${image.url}-${index}`}
              src={image.url}
              alt={`Location gallery ${index + 1}`}
              onRemove={() =>
                image.publicId &&
                removeImage("images", image.publicId)
              }
              removeLabel={`Remove location image ${index + 1}`}
            />
          ))}
          {galleryFiles.map((file, index) => (
            <ImageTile
              key={`${file.name}-${file.lastModified}-${index}`}
              src={galleryPreviewUrls?.[index]}
              alt={`New location gallery image ${index + 1}`}
              onRemove={() => removeGalleryFile(index)}
              removeLabel={`Remove new location image ${file.name}`}
            />
          ))}
          <label className={styles.sub_img_add}>
            <span>+</span>
            <span>Add images</span>
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={selectGalleryFiles}
            />
          </label>
        </div>
      </div>

      <div className={styles.main_txt_info_container}>
        <div className={styles.short_info_container}>
          <label>
            Title
            <input
              className={styles.short_info}
              value={draft.title || ""}
              onChange={(event) => updateField("title", event.target.value)}
            />
          </label>
          <label>
            Subtitle
            <input
              className={styles.short_info}
              value={draft.subTitle || ""}
              onChange={(event) => updateField("subTitle", event.target.value)}
            />
          </label>
          <label>
            Street
            <input
              className={styles.short_info}
              value={draft.location?.street || ""}
              onChange={(event) =>
                updateLocationField("street", event.target.value)
              }
            />
          </label>
          <label>
            City
            <input
              className={styles.short_info}
              value={draft.location?.city || ""}
              onChange={(event) =>
                updateLocationField("city", event.target.value)
              }
            />
          </label>
          <label>
            Postal code
            <input
              className={styles.short_info}
              value={draft.location?.postal || ""}
              onChange={(event) =>
                updateLocationField("postal", event.target.value)
              }
            />
          </label>
          <label>
            Google Maps link
            <input
              className={styles.short_info}
              type="url"
              value={draft.location?.mapLink || ""}
              onChange={(event) =>
                updateLocationField("mapLink", event.target.value)
              }
            />
          </label>
        </div>

        <div className={styles.long_info_container}>
          <label>
            Short description
            <textarea
              className={styles.long_info}
              rows={4}
              value={draft.shortDescription || ""}
              onChange={(event) =>
                updateField("shortDescription", event.target.value)
              }
            />
          </label>
          <label>
            Long description
            <textarea
              className={styles.long_info}
              rows={8}
              value={draft.longDescription || ""}
              onChange={(event) =>
                updateField("longDescription", event.target.value)
              }
            />
          </label>
        </div>
      </div>

      <div className={styles.main_btns_container}>
        <button
          type="button"
          className={`${styles.btn} ${styles.btn_primary}`}
          onClick={saveLocation}
          disabled={locationsLoading}
        >
          {draft._id ? "Save location" : "Create location"}
        </button>
      </div>
    </div>
  );
}

function SectionEdit({
  section,
  sectionIndex,
  updateSection,
  setSelectedSectionIndex,
  removeSection,
  saveLocation,
  selectSectionMainImage,
  selectSectionGalleryFiles,
  sectionGalleryFiles,
  removeImage,
  clearSectionMainImage,
  removeSectionGalleryFile,
  sectionMainPreviewUrls,
  sectionGalleryPreviewUrls,
  locationsLoading,
  isPersisted,
}) {
  if (!section) return null;

  const imageUrl =
    sectionMainPreviewUrls?.[sectionIndex] || getSectionMainImage(section);
  const pendingGalleryFiles = sectionGalleryFiles[sectionIndex] || [];
  const pendingGalleryPreviewUrls =
    sectionGalleryPreviewUrls?.[sectionIndex] || [];

  return (
    <div className={styles.section_info_container}>
      <div className={styles.main_img_info_container}>
        <div className={styles.main_img}>
          {imageUrl ? (
            <img className={styles.img} src={imageUrl} alt={section.title} />
          ) : (
            <div className={styles.image_placeholder}>No section image</div>
          )}
          <label className={styles.main_img_upload}>
            {imageUrl ? "Change image" : "Add section image"}
            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(event) =>
                selectSectionMainImage(sectionIndex, event)
              }
            />
          </label>
          {imageUrl && (
            <button
              type="button"
              className={styles.image_remove}
              aria-label="Remove section main image"
              onClick={() => clearSectionMainImage(sectionIndex)}
            >
              ×
            </button>
          )}
        </div>

        <div className={styles.sub_imgs_container}>
          {(section.images || []).map((image, index) => (
            <ImageTile
              key={image.publicId || `${image.url}-${index}`}
              src={image.url}
              alt={`${section.title || "Section"} gallery ${index + 1}`}
              onRemove={() =>
                image.publicId &&
                removeImage("sectionImages", image.publicId, sectionIndex)
              }
              removeLabel={`Remove section image ${index + 1}`}
            />
          ))}
          {pendingGalleryFiles.map((file, index) => (
            <ImageTile
              key={`${file.name}-${file.lastModified}-${index}`}
              src={pendingGalleryPreviewUrls[index]}
              alt={`New ${section.title || "section"} image ${index + 1}`}
              onRemove={() =>
                removeSectionGalleryFile(sectionIndex, index)
              }
              removeLabel={`Remove new section image ${file.name}`}
            />
          ))}
          <label className={styles.sub_img_add}>
            <span>+</span>
            <span>Add images</span>
            <input
              type="file"
              accept="image/*"
              multiple
              hidden
              onChange={(event) =>
                selectSectionGalleryFiles(sectionIndex, event)
              }
            />
          </label>
        </div>
      </div>

      <div className={styles.main_txt_info_container}>
        <div className={styles.short_info_container}>
          <label>
            Title
            <input
              className={styles.short_info}
              value={section.title || ""}
              onChange={(event) =>
                updateSection(sectionIndex, "title", event.target.value)
              }
            />
          </label>
          <label>
            Subtitle
            <input
              className={styles.short_info}
              value={section.subTitle || ""}
              onChange={(event) =>
                updateSection(sectionIndex, "subTitle", event.target.value)
              }
            />
          </label>
        </div>

        <div className={styles.long_info_container}>
          <label>
            Short description
            <textarea
              className={styles.long_info}
              rows={4}
              value={section.shortDescription || ""}
              onChange={(event) =>
                updateSection(
                  sectionIndex,
                  "shortDescription",
                  event.target.value,
                )
              }
            />
          </label>
          <label>
            Long description
            <textarea
              className={styles.long_info}
              rows={8}
              value={section.longDescription || ""}
              onChange={(event) =>
                updateSection(
                  sectionIndex,
                  "longDescription",
                  event.target.value,
                )
              }
            />
          </label>
        </div>
      </div>

      <div className={styles.section_btns_container}>
        <button
          type="button"
          className={styles.btn}
          onClick={() => setSelectedSectionIndex(null)}
        >
          Go Back
        </button>
        {isPersisted && (
          <button
            type="button"
            className={`${styles.btn} ${styles.btn_danger}`}
            onClick={() => removeSection(sectionIndex)}
          >
            Remove section
          </button>
        )}
        <button
          type="button"
          className={`${styles.btn} ${styles.btn_primary}`}
          onClick={saveLocation}
          disabled={locationsLoading}
        >
          Save
        </button>
      </div>
    </div>
  );
}
