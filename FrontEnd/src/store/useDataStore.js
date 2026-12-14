import { create } from "zustand";
import { createAuthSlice } from "./slices/authSlice.js";
import { createAppointmentSlice } from "./slices/appointmentSlice.js";
import { createInfoSlice } from "./slices/infoSlice.js";
import { createLocationSlice } from "./slices/locationSlice.js";
import { createServiceSlice } from "./slices/serviceSlice.js";

export const useDataStore = create((...args) => ({
  ...createAuthSlice(...args),
  ...createAppointmentSlice(...args),
  ...createInfoSlice(...args),
  ...createLocationSlice(...args),
  ...createServiceSlice(...args),
}));