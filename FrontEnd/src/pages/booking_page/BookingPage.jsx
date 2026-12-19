import styles from "./BookingPage.module.css";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { AppointmentSearch } from "./components/AppointmentSearch.jsx";
import { ResultsTemplate } from "./components/ResultsTemplate.jsx";
import {
  getTakenTimes,
  postAppointment,
  getByPhone,
} from "../../api/appointments.js";
import {useDataStore} from "../../store/useDataStore.js";
import { getServices } from "../../api/services.js";


function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getTimeInMinutes(time) {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

function getOpeningTimeSlots(workTime, date) {
  if (!Array.isArray(workTime) || !date) return [];

  const schedules = workTime.filter((entry) => entry.date === date);
  const slots = new Set();
  for (const schedule of schedules) {
    if (
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(schedule.start) ||
      !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(schedule.end)
    ) {
      continue;
    }

    const start = getTimeInMinutes(schedule.start);
    const end = getTimeInMinutes(schedule.end);
    if (end <= start) continue;

    for (let minutes = start; minutes < end; minutes += 30) {
      const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
      const remainder = String(minutes % 60).padStart(2, "0");
      slots.add(`${hours}:${remainder}`);
    }
  }
  return [...slots].sort();
}

export default function BookingPage() {
  const workTimeInfo = useDataStore((state) => state.info.workTime);
  const dateToday = getLocalDateString();
  const currentTimeInMinutes = getTimeInMinutes(
    `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`,
  );

  //taken times data
  const [takenTimes, setTakenTimes] = useState([]);
  const [services, setServices] = useState([]);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSearching, setIsSearching] = useState(false);

  //search by phone apointment data
  const [searchPhone, setSearchPhone] = useState("");
  const [appointmentsByPhone, setAppointmentsByPhone] = useState([]);
  const [showAppointmentSearch, setShowAppointmentSearch] = useState(true);
  const [showAppointments, setShowAppointments] = useState(false);

  //appointment data
  const [selectedService, setSelectedService] = useState("");
  const [selectedDate, setSelectedDate] = useState(dateToday);
  const [selectedTime, setSelectedTime] = useState("");
  const [fullname, setFullname] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [details, setDetails] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const serviceData = await getServices();
        if (!active) return;
        const loadedServices = Array.isArray(serviceData)
          ? serviceData
          : serviceData.services || [];
        setServices(
          loadedServices
            .map((service) => ({
              serviceName: service.headline || service.serviceName,
              price:
                typeof service.price === "number"
                  ? `€${service.price}`
                  : service.price,
            }))
            .filter((service) => service.serviceName),
        );
      } catch (error) {
        if (active) {
          toast(error.message || "Failed to load services", {
            className: "errorToast",
            progressClassName: "errorProgress",
          });
        }
      } finally {
        if (active) setServicesLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!selectedDate) {
      setTakenTimes([]);
      return () => {
        active = false;
      };
    }
    (async () => {
      try {
        const data = await getTakenTimes(selectedDate);
        if (active) setTakenTimes(data.times ?? []);
      } catch (error) {
        if (active) {
          setTakenTimes([]);
          toast(error.message || "Failed to load available times", {
            className: "errorToast",
            progressClassName: "errorProgress",
          });
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [selectedDate]);

  const timeSlots = getOpeningTimeSlots(workTimeInfo, selectedDate).map((time) => {
    const timeSlot = getTimeInMinutes(time);

    for (const takenTime of takenTimes) {
      if (
        selectedDate &&
        selectedDate !== "" &&
        selectedDate === takenTime.date.slice(0, 10)
      ) {
        if (time === takenTime.time) return { time: time, available: false };
      }
    }

    if (selectedDate === dateToday && currentTimeInMinutes > timeSlot)
      return { time: time, available: false };

    return { time: time, available: true };
  });

  async function handleConfirmAppointment(event) {
    event.preventDefault();

    if (
      !selectedService ||
      !selectedDate ||
      !selectedTime ||
      !fullname.trim() ||
      !phone.trim()
    ) {
      toast("Choose a service, date, time, name, and phone number", {
        className: "errorToast",
        progressClassName: "errorProgress",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await postAppointment({
        fullname: fullname.trim(),
        phone: phone.trim(),
        email: email.trim(),
        service: selectedService,
        time: selectedTime,
        date: selectedDate,
        details: details.trim(),
      });
      toast("Appointment confirmed", {
        className: "successToast",
        progressClassName: "successProgress",
      });
      setSelectedTime("");
      setFullname("");
      setPhone("");
      setEmail("");
      setDetails("");
      const data = await getTakenTimes(selectedDate);
      setTakenTimes(data.times ?? []);
    } catch (error) {
      toast(error.message || "Failed to confirm appointment", {
        className: "errorToast",
        progressClassName: "errorProgress",
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSearchByPhone() {
    if (!searchPhone.trim()) {
      toast("Enter your phone number", {
        className: "errorToast",
        progressClassName: "errorProgress",
      });
      return;
    }

    setIsSearching(true);
    try {
      const foundAppointments = await getByPhone(searchPhone.trim());
      setAppointmentsByPhone(foundAppointments.appointments ?? []);
      setShowAppointments(true);
    } catch (error) {
      toast(error.message || "Failed to load appointments", {
        className: "errorToast",
        progressClassName: "errorProgress",
      });
    } finally {
      setIsSearching(false);
    }
  }

  function handleCloseAppointments() {
    setShowAppointments(false);
    setSearchPhone("");
  }

  function dateComparison(dateA, dateB) {
    //is date A bigger then date B
    if (dateA >= dateB) {
      return true;
    }
    return false;
  }

  function handleDateShift(days) {
    const [year, month, day] = (selectedDate || dateToday)
      .split("-")
      .map(Number);
    const nextDate = new Date(year, month - 1, day + days);
    const nextDateString = getLocalDateString(nextDate);

    if (nextDateString < dateToday) return;

    setSelectedDate(nextDateString);
    setSelectedTime("");
  }

  return (
    <div className={styles.booking_page}>
      {showAppointmentSearch && ( //search appointment
        <AppointmentSearch
          searchPhone={searchPhone}
          setSearchPhone={setSearchPhone}
          onClose={() => setShowAppointmentSearch(false)}
          onSearch={handleSearchByPhone}
          isSearching={isSearching}
        />
      )}
      {!showAppointmentSearch && ( //expand search appointment
        <button
          type="button"
          aria-label="Open appointment search"
          className={styles.open_appointment_search_btn}
          onClick={() => setShowAppointmentSearch(true)}
        >
          <span className={styles.appointment_search_icon}>+</span>
        </button>
      )}
      {showAppointments && ( //FOUND appointments template
        <ResultsTemplate
          appointments={appointmentsByPhone}
          onClose={handleCloseAppointments}
          dateComparison={dateComparison}
          dateToday={dateToday}
        />
      )}

      {!showAppointments &&
        showAppointmentSearch && ( //OPEN/CLOSE appointments template
          <div className={styles.appointment_search_reopen}>
            <button
              type="button"
              className={styles.open_appointments_list}
              onClick={() => setShowAppointments(true)}
            >
              open
            </button>
          </div>
        )}
      <section className={styles.booking_page_section}>
        <div className={styles.booking_page_title_wrapper}>
          <p className={styles.booking_page_eyebrow}>BOOK APPOINTMENTS</p>
          <h2>Claim your chair.</h2>
        </div>

        <form onSubmit={handleConfirmAppointment}>
          <div className={styles.booking_page_service_section}>
            <p className={styles.booking_page_eyebrow}>CHOOSE A SERVICE</p>
            <div className={styles.booking_page_service_grid}>
              {servicesLoading ? (
                <>Loading services...</>
              ) : services.length > 0 ? (
                services.map((service, index) => (
                  <button
                    key={index}
                    type="button"
                    className={
                      selectedService === service.serviceName
                        ? styles.booking_page_service_btn_selected
                        : styles.booking_page_service_btn
                    }
                    onClick={() => setSelectedService(service.serviceName)}
                  >
                    {service.serviceName}{" "}
                    <span className={styles.booking_page_service_price}>
                      {service.price}
                    </span>
                  </button>
                ))
              ) : (
                <>failed to load services</>
              )}
            </div>
          </div>
          <div className={styles.booking_page_date_section}>
            <p className={styles.booking_page_eyebrow}>CHOOSE A DATE</p>
            <div className={styles.booking_page_date_controls}>
              <button
                type="button"
                onClick={() => handleDateShift(-1)}
                className={styles.booking_page_date_shift}
                aria-label="Previous date"
              >
                {"<"}
              </button>
              <input
                type="date"
                min={dateToday}
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSelectedTime("");
                }}
                className={styles.booking_page_date_input}
                required
              />
              <button
                type="button"
                onClick={() => handleDateShift(1)}
                className={styles.booking_page_date_shift}
                aria-label="Next date"
              >
                {">"}
              </button>
            </div>
          </div>
          <div className={styles.booking_page_time_section}>
            <p className={styles.booking_page_eyebrow}>CHOOSE A TIME</p>
            <div className={styles.booking_page_time_grid}>
              {timeSlots.length > 0 ? (
                timeSlots.map((slot, index) => (
                  <button
                    key={index}
                    type="button"
                    className={[
                      styles.booking_page_time_btn,
                      !slot.available &&
                        styles.booking_page_time_btn_unavailable,
                      selectedTime === slot.time &&
                        styles.booking_page_time_btn_selected,
                    ]
                      .filter(Boolean)
                      .join(" ")}
                    onClick={() => setSelectedTime(slot.time)}
                    disabled={!slot.available}
                  >
                    {slot.time}
                  </button>
                ))
              ) : (
                <p className={styles.booking_page_time_empty}>
                  No opening hours are listed for this date.
                </p>
              )}
            </div>
          </div>
          <div className={styles.booking_page_details_section}>
            <p className={styles.booking_page_eyebrow}>YOUR DETAILS</p>

            <div className={styles.booking_page_details_fields}>
              <div className={styles.booking_page_name_phone_fields}>
                <input
                  type="text"
                  value={fullname}
                  onChange={(e) => {
                    setFullname(e.target.value);
                  }}
                  placeholder="Full Name"
                  required
                />
                <input
                  type="tel"
                  inputMode="numeric"
                  value={phone}
                  onChange={(e) => {
                    setPhone(e.target.value.replace(/\D/g, ""));
                  }}
                  placeholder="Phone Number"
                  required
                />
              </div>
              <input
                className={styles.booking_page_email_input}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
                type="email"
                placeholder="Email Address (Optional)"
              />
              <textarea
                className={styles.booking_page_message_input}
                maxLength="400"
                value={details}
                onChange={(e) => {
                  setDetails(e.target.value);
                }}
                placeholder="Anything we should know? (Optional)"
              ></textarea>
            </div>
          </div>
          <button
            type="submit"
            className={styles.booking_page_submit_btn}
            disabled={isSubmitting}
          >
            {isSubmitting ? "CONFIRMING..." : "CONFIRM APPOINTMENT"}
          </button>
        </form>
      </section>
    </div>
  );
}
