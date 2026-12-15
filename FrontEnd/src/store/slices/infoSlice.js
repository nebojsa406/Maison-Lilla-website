import { createAuthenticatedRequest, getApiUrl, readResponse } from "../api.js";

const days = [
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
];

function createEmptyInfo() {
  return {
    mainImage: { url: "", publicId: "" },
    contact: {
      name: "",
      phone: "",
      email: "",
      tiktok: "",
      youtube: "",
      instagram: "",
      facebook: "",
      x: "",
      linkedin: "",
      reddit: "",
      snapchat: "",
      pintrest: "",
    },
    location: { street: "", city: "", postal: "" },
    workTime: Object.fromEntries(
      days.map((day) => [
        day,
        { openTime: "", closeTime: "", isOpen: false },
      ]),
    ),
    extra: "",
  };
}

function mergeInfo(info) {
  const emptyInfo = createEmptyInfo();
  return {
    ...emptyInfo,
    ...info,
    contact: { ...emptyInfo.contact, ...info.contact },
    location: { ...emptyInfo.location, ...info.location },
    workTime: Object.fromEntries(
      days.map((day) => [
        day,
        { ...emptyInfo.workTime[day], ...info.workTime?.[day] },
      ]),
    ),
  };
}

export const createInfoSlice = (set, get) => ({
  info: createEmptyInfo(),
  infoLoading: false,
  infoSaving: false,
  infoError: null,

  setInfoField: (section, field, value) =>
    set((state) => ({
      info:
        section === "root"
          ? { ...state.info, [field]: value }
          : {
              ...state.info,
              [section]: {
                ...state.info[section],
                [field]: value,
              },
            },
      infoError: null,
    })),

  fetchInfo: async () => {
    set({ infoLoading: true, infoError: null });
    try {
      let data;
      try {
        data = await readResponse(
          await fetch(`${getApiUrl()}/info/current`, {
            credentials: "include",
          }),
        );
      } catch (error) {
        if (error.status !== 404) throw error;
        set({ info: createEmptyInfo(), infoLoading: false });
        return null;
      }

      const info = mergeInfo(data);
      set({ info, infoLoading: false });
      return info;
    } catch (error) {
      set({ infoLoading: false, infoError: error.message });
      throw error;
    }
  },

  saveInfo: async (infoData = get().info, files = {}, accessToken) => {
    const token = accessToken || get().accessToken;
    set({ infoSaving: true, infoError: null });
    try {
      const formData = new FormData();
      formData.append("data", JSON.stringify(infoData));
      if (files.mainImage) formData.append("mainImage", files.mainImage);

      const data = await createAuthenticatedRequest(
        `${getApiUrl()}/info/current`,
        {
          method: "PUT",
          credentials: "include",
          body: formData,
        },
        token,
        get,
      );
      const info = mergeInfo(data);
      set({ info, infoSaving: false });
      return info;
    } catch (error) {
      set({ infoSaving: false, infoError: error.message });
      throw error;
    }
  },

  resetInfo: () =>
    set({
      info: createEmptyInfo(),
      infoLoading: false,
      infoSaving: false,
      infoError: null,
    }),
});
