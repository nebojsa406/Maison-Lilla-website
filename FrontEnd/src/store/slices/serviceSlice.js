import {
  createAuthenticatedRequest,
  getApiUrl,
  readResponse,
} from "../api.js";

function createServiceFormData(service, files = {}) {
  const formData = new FormData();
  const payload = { ...service };
  delete payload._id;
  delete payload.__v;
  payload.services = (payload.services || []).map((item) => {
    const { _draftKey, ...offering } = item;
    return offering;
  });
  formData.append("data", JSON.stringify(payload));

  if (files.mainImage) formData.append("mainImage", files.mainImage);
  for (const file of files.galleryImages || []) {
    formData.append("categoryImages", file);
  }
  for (const upload of files.serviceImages || []) {
    formData.append(upload.fieldName, upload.file);
  }

  return formData;
}

export const createServiceSlice = (set, get) => ({
  services: [],
  selectedService: null,
  servicesLoading: false,
  servicesError: null,

  setSelectedService: (service) => set({ selectedService: service }),

  fetchServices: async () => {
    set({ servicesLoading: true, servicesError: null });
    try {
      const data = await readResponse(
        await fetch(`${getApiUrl()}/services`, { credentials: "include" }),
      );
      const services = Array.isArray(data) ? data : data?.services || [];
      set({ services, servicesLoading: false });
      return services;
    } catch (error) {
      set({ servicesLoading: false, servicesError: error.message });
      throw error;
    }
  },

  createService: async (service, files = {}, accessToken) => {
    set({ servicesLoading: true, servicesError: null });
    try {
      const data = await createAuthenticatedRequest(
        `${getApiUrl()}/services`,
        {
          method: "POST",
          credentials: "include",
          body: createServiceFormData(service, files),
        },
        accessToken || get().accessToken,
        get,
      );
      set((state) => ({
        services: [data, ...state.services],
        selectedService: data,
        servicesLoading: false,
      }));
      return data;
    } catch (error) {
      set({ servicesLoading: false, servicesError: error.message });
      throw error;
    }
  },

  updateService: async (id, service, files = {}, accessToken) => {
    if (!id) throw new Error("Service id is required");
    set({ servicesLoading: true, servicesError: null });
    try {
      const data = await createAuthenticatedRequest(
        `${getApiUrl()}/services/${encodeURIComponent(id)}`,
        {
          method: "PUT",
          credentials: "include",
          body: createServiceFormData(service, files),
        },
        accessToken || get().accessToken,
        get,
      );
      set((state) => ({
        services: state.services.map((item) =>
          item._id === data._id ? data : item,
        ),
        selectedService: data,
        servicesLoading: false,
      }));
      return data;
    } catch (error) {
      set({ servicesLoading: false, servicesError: error.message });
      throw error;
    }
  },

  deleteService: async (id, accessToken) => {
    if (!id) throw new Error("Service id is required");
    set({ servicesLoading: true, servicesError: null });
    try {
      await createAuthenticatedRequest(
        `${getApiUrl()}/services/${encodeURIComponent(id)}`,
        { method: "DELETE", credentials: "include" },
        accessToken || get().accessToken,
        get,
      );
      set((state) => ({
        services: state.services.filter((item) => item._id !== id),
        selectedService:
          state.selectedService?._id === id ? null : state.selectedService,
        servicesLoading: false,
      }));
    } catch (error) {
      set({ servicesLoading: false, servicesError: error.message });
      throw error;
    }
  },

  resetServices: () =>
    set({
      services: [],
      selectedService: null,
      servicesLoading: false,
      servicesError: null,
    }),
});
