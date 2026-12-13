import { getApiUrl, readResponse } from "../api.js";

function createAuthenticatedRequest(url, options, accessToken, get) {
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

function createLocationFormData(data = {}, files = {}) {
  const formData = new FormData();
  const payload = { ...data };
  delete payload._id;
  delete payload.__v;
  formData.append("data", JSON.stringify(payload));

  if (files.mainImage) {
    formData.append("mainImage", files.mainImage);
  }

  for (const file of files.images || []) {
    formData.append("images", file);
  }

  for (const [index, sectionFiles] of Object.entries(
    files.sectionMainImages || {},
  )) {
    if (sectionFiles) {
      formData.append(`sectionMain_${index}`, sectionFiles);
    }
  }

  for (const [index, sectionFiles] of Object.entries(
    files.sectionImages || {},
  )) {
    for (const file of sectionFiles || []) {
      formData.append(`sectionImages_${index}`, file);
    }
  }

  return formData;
}

export const createLocationSlice = (set, get) => ({
  locations: [],
  selectedLocation: null,
  locationsLoading: false,
  locationsError: null,

  clearLocationsError: () => set({ locationsError: null }),

  setSelectedLocation: (location) =>
    set({ selectedLocation: location }),

  clearSelectedLocation: () =>
    set({ selectedLocation: null }),

  fetchLocations: async () => {
    set({ locationsLoading: true, locationsError: null });
    try {
      const data = await readResponse(
        await fetch(`${getApiUrl()}/locations`, {
          credentials: "include",
        }),
      );
      const locations = data?.locations || [];
      set({ locations, locationsLoading: false });
      return locations;
    } catch (error) {
      set({ locationsLoading: false, locationsError: error.message });
      throw error;
    }
  },

  fetchLocationById: async (id) => {
    if (!id) throw new Error("Location id is required");

    set({ locationsLoading: true, locationsError: null });
    try {
      const data = await readResponse(
        await fetch(`${getApiUrl()}/locations/${encodeURIComponent(id)}`, {
          credentials: "include",
        }),
      );
      const location = data?.location || null;
      set({ selectedLocation: location, locationsLoading: false });
      return location;
    } catch (error) {
      set({ locationsLoading: false, locationsError: error.message });
      throw error;
    }
  },

  createLocation: async (locationData, files = {}, accessToken) => {
    const token = accessToken || get().accessToken;
    set({ locationsLoading: true, locationsError: null });

    try {
      const data = await createAuthenticatedRequest(
        `${getApiUrl()}/locations`,
        {
          method: "POST",
          credentials: "include",
          body: createLocationFormData(locationData, files),
        },
        token,
        get,
      );
      const location = data?.location;
      set((state) => ({
        locations: location
          ? [location, ...state.locations]
          : state.locations,
        selectedLocation: location || null,
        locationsLoading: false,
      }));
      return location;
    } catch (error) {
      set({ locationsLoading: false, locationsError: error.message });
      throw error;
    }
  },

  updateLocation: async (id, locationData, files = {}, accessToken) => {
    if (!id) throw new Error("Location id is required");
    const token = accessToken || get().accessToken;
    set({ locationsLoading: true, locationsError: null });

    try {
      const data = await createAuthenticatedRequest(
        `${getApiUrl()}/locations/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          credentials: "include",
          body: createLocationFormData(locationData, files),
        },
        token,
        get,
      );
      const location = data?.location;
      set((state) => ({
        locations: location
          ? state.locations.map((item) =>
              item._id === location._id ? location : item,
            )
          : state.locations,
        selectedLocation: location || state.selectedLocation,
        locationsLoading: false,
      }));
      return location;
    } catch (error) {
      set({ locationsLoading: false, locationsError: error.message });
      throw error;
    }
  },

  patchLocation: async (id, locationData, files = {}, accessToken) => {
    if (!id) throw new Error("Location id is required");
    const token = accessToken || get().accessToken;
    set({ locationsLoading: true, locationsError: null });

    try {
      const data = await createAuthenticatedRequest(
        `${getApiUrl()}/locations/${encodeURIComponent(id)}`,
        {
          method: "PATCH",
          credentials: "include",
          body: createLocationFormData(locationData, files),
        },
        token,
        get,
      );
      const location = data?.location;
      set((state) => ({
        locations: location
          ? state.locations.map((item) =>
              item._id === location._id ? location : item,
            )
          : state.locations,
        selectedLocation: location || state.selectedLocation,
        locationsLoading: false,
      }));
      return location;
    } catch (error) {
      set({ locationsLoading: false, locationsError: error.message });
      throw error;
    }
  },

  deleteLocation: async (id, accessToken) => {
    if (!id) throw new Error("Location id is required");
    const token = accessToken || get().accessToken;
    set({ locationsLoading: true, locationsError: null });

    try {
      await createAuthenticatedRequest(
        `${getApiUrl()}/locations/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          credentials: "include",
        },
        token,
        get,
      );
      set((state) => ({
        locations: state.locations.filter((item) => item._id !== id),
        selectedLocation:
          state.selectedLocation?._id === id ? null : state.selectedLocation,
        locationsLoading: false,
      }));
      return true;
    } catch (error) {
      set({ locationsLoading: false, locationsError: error.message });
      throw error;
    }
  },

  removeLocationImage: async (
    id,
    imageType,
    publicId,
    sectionIndex,
    accessToken,
  ) => {
    if (!id) throw new Error("Location id is required");
    if (!imageType) throw new Error("Image type is required");
    if (!publicId) throw new Error("Image public id is required");

    const token = accessToken || get().accessToken;
    set({ locationsLoading: true, locationsError: null });

    try {
      const data = await createAuthenticatedRequest(
        `${getApiUrl()}/locations/${encodeURIComponent(id)}/image`,
        {
          method: "DELETE",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            imageType,
            publicId,
            ...(Number.isInteger(sectionIndex) ? { sectionIndex } : {}),
          }),
        },
        token,
        get,
      );
      const location = data?.location;
      set((state) => ({
        locations: location
          ? state.locations.map((item) =>
              item._id === location._id ? location : item,
            )
          : state.locations,
        selectedLocation: location || state.selectedLocation,
        locationsLoading: false,
      }));
      return location;
    } catch (error) {
      set({ locationsLoading: false, locationsError: error.message });
      throw error;
    }
  },

  resetLocations: () =>
    set({
      locations: [],
      selectedLocation: null,
      locationsLoading: false,
      locationsError: null,
    }),
});
