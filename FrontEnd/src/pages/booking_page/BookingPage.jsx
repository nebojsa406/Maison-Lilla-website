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
import { useDataStore } from "../../store/useDataStore.js";
import { getServices } from "../../api/services.js";
import BookingCalendar from "./components/BookingCalendar.jsx";
import {
  getLocalDateString,
  getTimeInMinutes,
  getOpeningTimeSlots,
} from "../../components/general/functions/generalFunctions.js";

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
  const [showAppointmentSearch, setShowAppointmentSearch] = useState(false);
  const [showAppointments, setShowAppointments] = useState(false);

  //appointment data
  const [selectedServiceKey, setSelectedServiceKey] = useState("");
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
        setServices(loadedServices.flatMap((category) => {
          const offerings = Array.isArray(category.services)
            ? category.services
            : category.headline
              ? [category]
              : [];
          return offerings.filter((offering) => offering.headline || offering.serviceName)
            .map((offering, index) => {
              const name = offering.headline || offering.serviceName;
              return {
                key: `${category._id || category.title}:${offering._id || index}:${name}`,
                categoryId: category._id,
                serviceId: offering._id,
                categoryTitle: category.title || "",
                serviceName: name,
                label:
                  category.title && category.title !== name
                    ? `${category.title} — ${name}`
                    : name,
                price: offering.price,
                time: Number(offering.time) || 30,
              };
            });
        }));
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

  const timeSlots = getOpeningTimeSlots(workTimeInfo, selectedDate).map(
    (time) => {
      const timeSlot = getTimeInMinutes(time);
      const selectedOffering = services.find(
        (service) => service.key === selectedServiceKey,
      );
      const duration = selectedOffering?.time || 30;

      const overlaps = takenTimes.some((takenTime) => {
        if (selectedDate !== takenTime.date.slice(0, 10)) return false;
        const takenStart = getTimeInMinutes(takenTime.time);
        const takenEnd = takenStart + (Number(takenTime.serviceDuration) || 30);
        return timeSlot < takenEnd && takenStart < timeSlot + duration;
      });
      if (overlaps) return { time, available: false };

      if (selectedDate === dateToday && currentTimeInMinutes > timeSlot) {
        return { time, available: false };
      }
      const fitsSchedule =
        !selectedOffering ||
        Array.isArray(workTimeInfo) && workTimeInfo.some((entry) => {
          if (entry.date !== selectedDate) return false;
          if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(entry.start) ||
              !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(entry.end)) return false;
          return (
            timeSlot >= getTimeInMinutes(entry.start) &&
            timeSlot + duration <= getTimeInMinutes(entry.end)
          );
        });
      return { time, available: fitsSchedule };
    },
  );

  async function handleConfirmAppointment(event) {
    event.preventDefault();

    if (
      !selectedServiceKey ||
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

    const selectedService = services.find(
      (service) => service.key === selectedServiceKey,
    );
    if (!selectedService) {
      toast("Choose an available service", {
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
        service: selectedService.serviceName,
        ...(selectedService.categoryId && selectedService.serviceId
          ? {
              serviceCategoryId: selectedService.categoryId,
              serviceId: selectedService.serviceId,
            }
          : {}),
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

  return (
    <div className={styles.booking_page}>
      <section className={styles.booking_page_section}>
        <div className={styles.booking_page_title_wrapper}>
          <p className={styles.booking_page_eyebrow}>BOOK APPOINTMENTS</p>
          <h2>Claim your chair.</h2>
        </div>

        <div className={styles.appointment_tools_section}>
          {showAppointmentSearch ? (
            <AppointmentSearch
              searchPhone={searchPhone}
              setSearchPhone={setSearchPhone}
              onClose={() => setShowAppointmentSearch(false)}
              onSearch={handleSearchByPhone}
              isSearching={isSearching}
            />
          ) : (
            <button
              type="button"
              className={styles.open_appointment_search_btn}
              onClick={() => setShowAppointmentSearch(true)}
            >
              Find you'r appointment
            </button>
          )}

          {!showAppointments && showAppointmentSearch && (
            <button
              type="button"
              className={styles.open_appointments_list}
              onClick={() => setShowAppointments(true)}
            >
              open
            </button>
          )}

          {showAppointments && (
            <ResultsTemplate
              appointments={appointmentsByPhone}
              onClose={handleCloseAppointments}
            />
          )}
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
                      selectedServiceKey === service.key
                        ? styles.booking_page_service_btn_selected
                        : styles.booking_page_service_btn
                    }
                    onClick={() => {
                      setSelectedServiceKey(service.key);
                      setSelectedTime("");
                    }}
                  >
                    {service.label}{" "}
                    <span className={styles.booking_page_service_price}>
                      €{service.price} · {service.time} min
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
            <BookingCalendar
              workTime={workTimeInfo}
              selectedDate={selectedDate}
              minDate={dateToday}
              onSelect={(date) => {
                setSelectedDate(date);
                setSelectedTime("");
              }}
            />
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
