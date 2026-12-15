import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import styles from "./LocationEditor.module.css";
import { useDataStore } from "../../../../store/useDataStore";

const emptyLocation = {
  title: "",
  subTitle: "",
  shortDescription: "",
  longDescription: "",
  location: {
    street: "",
    city: "",
    postal: "",
  },
  mainImage: { url: "", publicId: "" },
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
  if (location?.mainImage?.url) return location.mainImage.url;
  return location?.mainImageUrl || "";
}

function getSectionMainImage(section) {
  if (section?.mainImage?.url) return section.mainImage.url;
  return section?.mainImageUrl || "";
}

export default function LocationEditor() {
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [selectedSectionIndex, setSelectedSectionIndex] = useState(null);
  const [mainImageFile, setMainImageFile] = useState(null);
  const [galleryFiles, setGalleryFiles] = useState([]);
  const [sectionMainFiles, setSectionMainFiles] = useState({});
  const [sectionGalleryFiles, setSectionGalleryFiles] = useState({});
  const mainImageInput = useRef(null);
  const galleryInput = useRef(null);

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
    setDraft(cloneLocation(selectedLocation));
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

  const saveLocation = async () => {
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

      setSelectedLocation(saved);
      setMainImageFile(null);
      setGalleryFiles([]);
      setSectionMainFiles({});
      setSectionGalleryFiles({});
      toast.success(draft._id ? "Location updated" : "Location created");
    } catch (error) {
      toast.error(error.message);
    }
  };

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
          mainImage: { url: "", publicId: "" },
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
  };

  const selectGalleryFiles = (event) => {
    setGalleryFiles(Array.from(event.target.files || []));
  };

  const selectSectionMainImage = (index, event) => {
    const file = event.target.files?.[0] || null;
    setSectionMainFiles((current) => ({ ...current, [index]: file }));
  };

  const selectSectionGalleryFiles = (index, event) => {
    setSectionGalleryFiles((current) => ({
      ...current,
      [index]: Array.from(event.target.files || []),
    }));
  };

  const clearMainImage = () => {
    setMainImageFile(null);
    updateField("mainImage", { url: "", publicId: "" });
    updateField("mainImageUrl", "");
    updateField("mainImagePublicId", "");
  };

  const clearSectionMainImage = (index) => {
    setSectionMainFiles((current) => {
      const next = { ...current };
      delete next[index];
      return next;
    });
    updateSection(index, "mainImage", { url: "", publicId: "" });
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
              className={styles.btn}
              disabled={authLoading}
            >
              {authLoading ? "Signing in..." : "Sign in"}
            </button>
          </div>
        </form>
      </div>
    );
  }

  const mainImageUrl = mainImageFile
    ? URL.createObjectURL(mainImageFile)
    : getMainImage(draft);

  return (
    <div className={styles.editor}>
      <h1>EDIT LOCATION</h1>
      <button
        type="button"
        className={styles.btn}
        onClick={() => logoutUser().catch((error) => toast.error(error.message))}
      >
        Sign out
      </button>

      {locationsLoading && <p>Loading locations...</p>}
      {locationsError && <p>{locationsError}</p>}

      <div className={styles.info_container}>
        <h2>Main Location Info</h2>
        <MainInfoEdit
          draft={draft}
          updateField={updateField}
          updateLocationField={updateLocationField}
          saveLocation={saveLocation}
          mainImageUrl={mainImageUrl}
          mainImageInput={mainImageInput}
          galleryInput={galleryInput}
          selectMainImage={selectMainImage}
          selectGalleryFiles={selectGalleryFiles}
          galleryFiles={galleryFiles}
          removeImage={removeImage}
          clearMainImage={clearMainImage}
          hasMainImage={Boolean(mainImageUrl || mainImageFile)}
          locationsLoading={locationsLoading}
        />

        <h2>Sections Info</h2>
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
                  {getSectionMainImage(section) ? (
                    <img
                      className={styles.img}
                      src={getSectionMainImage(section)}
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
            sectionMainFiles={sectionMainFiles}
            sectionGalleryFiles={sectionGalleryFiles}
            removeImage={removeImage}
            clearSectionMainImage={clearSectionMainImage}
            locationsLoading={locationsLoading}
            isPersisted={Boolean(draft._id)}
          />
        )}
      </div>

      <div className={styles.showcase_container}>
        <h4>Services Showcase</h4>
      </div>
    </div>
  );
}

function MainInfoEdit({
  draft,
  updateField,
  updateLocationField,
  saveLocation,
  mainImageUrl,
  mainImageInput,
  galleryInput,
  selectMainImage,
  selectGalleryFiles,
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
        </div>

        <div className={styles.sub_imgs_container}>
          {(draft.images || []).map((image, index) => (
            <button
              type="button"
              key={image.publicId || `${image.url}-${index}`}
              className={styles.sub_img}
              onClick={() =>
                image.publicId &&
                removeImage("images", image.publicId)
              }
              title="Remove image"
            >
              <img className={styles.img} src={image.url} alt="Location" />
            </button>
          ))}
          <button
            type="button"
            className={styles.sub_img_add}
            onClick={() => galleryInput.current?.click()}
          >
            +
          </button>
        </div>
      </div>

      <input
        ref={mainImageInput}
        type="file"
        accept="image/*"
        hidden
        onChange={selectMainImage}
      />
      <input
        ref={galleryInput}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={selectGalleryFiles}
      />
      <button
        type="button"
        className={styles.btn}
        onClick={() => mainImageInput.current?.click()}
      >
        Choose main image
      </button>
      {hasMainImage && (
        <button
          type="button"
          className={styles.btn}
          onClick={clearMainImage}
        >
          Remove main image
        </button>
      )}
      {galleryFiles.length > 0 && (
        <p>{galleryFiles.length} gallery image(s) ready to upload</p>
      )}

      <div className={styles.main_txt_info_container}>
        <div className={styles.short_info_container}>
          <p>Title</p>
          <input
            className={styles.short_info}
            value={draft.title || ""}
            onChange={(event) => updateField("title", event.target.value)}
          />
          <p>Sub Title</p>
          <input
            className={styles.short_info}
            value={draft.subTitle || ""}
            onChange={(event) => updateField("subTitle", event.target.value)}
          />
          <p>Street</p>
          <input
            className={styles.short_info}
            value={draft.location?.street || ""}
            onChange={(event) =>
              updateLocationField("street", event.target.value)
            }
          />
          <p>City</p>
          <input
            className={styles.short_info}
            value={draft.location?.city || ""}
            onChange={(event) =>
              updateLocationField("city", event.target.value)
            }
          />
          <p>Postal Num.</p>
          <input
            className={styles.short_info}
            value={draft.location?.postal || ""}
            onChange={(event) =>
              updateLocationField("postal", event.target.value)
            }
          />
        </div>

        <div className={styles.long_info_container}>
          <p>Short Description</p>
          <textarea
            className={styles.long_info}
            rows={4}
            value={draft.shortDescription || ""}
            onChange={(event) =>
              updateField("shortDescription", event.target.value)
            }
          />
          <p>Long Description</p>
          <textarea
            className={styles.long_info}
            rows={8}
            value={draft.longDescription || ""}
            onChange={(event) =>
              updateField("longDescription", event.target.value)
            }
          />
        </div>
      </div>

      <div className={styles.main_btns_container}>
        <button
          type="button"
          className={styles.btn}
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
  sectionMainFiles,
  sectionGalleryFiles,
  removeImage,
  clearSectionMainImage,
  locationsLoading,
  isPersisted,
}) {
  if (!section) return null;

  const imageUrl = sectionMainFiles[sectionIndex]
    ? URL.createObjectURL(sectionMainFiles[sectionIndex])
    : getSectionMainImage(section);

  return (
    <div className={styles.section_info_container}>
      <div className={styles.main_img_info_container}>
        <div className={styles.main_img}>
          {imageUrl ? (
            <img className={styles.img} src={imageUrl} alt={section.title} />
          ) : (
            <div className={styles.image_placeholder}>No section image</div>
          )}
        </div>

        <div className={styles.sub_imgs_container}>
          {(section.images || []).map((image, index) => (
            <button
              type="button"
              key={image.publicId || `${image.url}-${index}`}
              className={styles.sub_img}
              onClick={() =>
                image.publicId &&
                removeImage("sectionImages", image.publicId, sectionIndex)
              }
              title="Remove section image"
            >
              <img className={styles.img} src={image.url} alt="Section" />
            </button>
          ))}
          <label className={styles.sub_img_add}>
            +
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

      <label className={styles.btn}>
        Choose section main image
        <input
          type="file"
          accept="image/*"
          hidden
          onChange={(event) =>
            selectSectionMainImage(sectionIndex, event)
          }
        />
      </label>
      {(imageUrl || sectionMainFiles[sectionIndex]) && (
        <button
          type="button"
          className={styles.btn}
          onClick={() => clearSectionMainImage(sectionIndex)}
        >
          Remove section main image
        </button>
      )}
      {(sectionGalleryFiles[sectionIndex]?.length || 0) > 0 && (
        <p>
          {sectionGalleryFiles[sectionIndex].length} section image(s) ready
        </p>
      )}

      <div className={styles.main_txt_info_container}>
        <div className={styles.short_info_container}>
          <p>Title</p>
          <input
            className={styles.short_info}
            value={section.title || ""}
            onChange={(event) =>
              updateSection(sectionIndex, "title", event.target.value)
            }
          />
          <p>Sub Title</p>
          <input
            className={styles.short_info}
            value={section.subTitle || ""}
            onChange={(event) =>
              updateSection(sectionIndex, "subTitle", event.target.value)
            }
          />
        </div>

        <div className={styles.long_info_container}>
          <p>Short Description</p>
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
          <p>Long Description</p>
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
            className={styles.btn}
            onClick={() => removeSection(sectionIndex)}
          >
            Remove section
          </button>
        )}
        <button
          type="button"
          className={styles.btn}
          onClick={saveLocation}
          disabled={locationsLoading}
        >
          Save
        </button>
      </div>
    </div>
  );
}
