import { createAuthenticatedRequest, getApiUrl, readResponse } from "../api.js";

function normalizeDate(date) {
  const match = typeof date === "string" && /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(date);
  if (!match) return "";

  const [, year, month, day] = match;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function createEmptyInfo() {
  return {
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
    workTime: [],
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
    workTime: Array.isArray(info.workTime)
      ? info.workTime.map((entry) => ({
          date: normalizeDate(entry.date),
          start: entry.start || "",
          end: entry.end || "",
        }))
      : [],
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

  saveInfo: async (infoData = get().info, accessToken) => {
    const token = accessToken || get().accessToken;
    set({ infoSaving: true, infoError: null });
    try {
      const data = await createAuthenticatedRequest(
        `${getApiUrl()}/info/current`,
        {
          method: "PUT",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(infoData),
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
