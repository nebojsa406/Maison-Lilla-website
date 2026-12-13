import { create } from "zustand";
import { createAuthSlice } from "./slices/authSlice.js";
import { createLocationSlice } from "./slices/locationSlice.js";

export const useDataStore = create((...args) => ({
  ...createAuthSlice(...args),
  ...createLocationSlice(...args),
}));