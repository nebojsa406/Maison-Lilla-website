import {
  createAuthenticatedRequest,
  getApiUrl,
} from "../api.js";

export const createAppointmentSlice = (set, get) => ({
  appointments: [],
  appointmentsLoading: false,
  appointmentsDeleting: false,
  appointmentsError: null,

  fetchAppointments: async () => {
    set({ appointmentsLoading: true, appointmentsError: null });
    try {
      const appointments = await createAuthenticatedRequest(
        `${getApiUrl()}/appointments`,
        { credentials: "include" },
        get().accessToken,
        get,
      );
      if (!Array.isArray(appointments)) {
        throw new Error("Unexpected appointments response");
      }
      set({ appointments, appointmentsLoading: false });
      return appointments;
    } catch (error) {
      set({
        appointmentsLoading: false,
        appointmentsError: error.message,
      });
      throw error;
    }
  },

  deleteAppointment: async (id) => {
    if (!id) throw new Error("Appointment id is required");
    set({ appointmentsDeleting: true, appointmentsError: null });
    try {
      await createAuthenticatedRequest(
        `${getApiUrl()}/appointments/${encodeURIComponent(id)}`,
        {
          method: "DELETE",
          credentials: "include",
        },
        get().accessToken,
        get,
      );
      set((state) => ({
        appointments: state.appointments.filter(
          (appointment) => appointment._id !== id,
        ),
        appointmentsDeleting: false,
      }));
    } catch (error) {
      set({
        appointmentsDeleting: false,
        appointmentsError: error.message,
      });
      throw error;
    }
  },

  resetAppointments: () =>
    set({
      appointments: [],
      appointmentsLoading: false,
      appointmentsDeleting: false,
      appointmentsError: null,
    }),
});
