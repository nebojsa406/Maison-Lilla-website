import {
  createAuthenticatedRequest,
  getApiUrl,
  readResponse,
} from "../api.js";

function createServiceUpdateFormData(service, files = {}) {
  const formData = new FormData();
  const payload = {
    ...service,
    services: (service.services || []).map((item) => {
      const { _draftKey, ...offering } = item;
      return offering;
    }),
  };
  formData.append("data", JSON.stringify(payload));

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
      set((state) => ({
        services,
        selectedService:
          services.find((service) => service._id === state.selectedService?._id) ||
          services[0] ||
          null,
        servicesLoading: false,
      }));
      return services;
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
          body: createServiceUpdateFormData(service, files),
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

  resetServices: () =>
    set({
      services: [],
      selectedService: null,
      servicesLoading: false,
      servicesError: null,
    }),
});
