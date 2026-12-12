import styles from "./BookingPage.module.css";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { AppointmentSearch } from "./AppointmentSearch.jsx";
import { ResultsTemplate } from "./ResultsTemplate.jsx";

// import {
//   getTakenTimes,
//   postAppointment,
//   getByPhone,
// } from "../../../api/appointments";
//import { getServices } from "../../../api/services.js"

const TIME_SLOTS = [
  "10:00",
  "10:30",
  "11:00",
  "11:30",
  "12:00",
  "12:30",
  "13:00",
  "13:30",
  "14:00",
  "14:30",
  "15:00",
  "15:30",
  "16:00",
  "16:30",
  "17:00",
  "17:30",
  "18:00",
  "18:30",
  "19:00",
  "19:30",
];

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

export default function BookingPage() {
  const dateToday = getLocalDateString();
  const currentTimeInMinutes = getTimeInMinutes(
    `${String(new Date().getHours()).padStart(2, "0")}:${String(new Date().getMinutes()).padStart(2, "0")}`,
  );

  //taken times data
  const [takenTimes, setTakenTimes] = useState([]);
  const [services, setServices] = useState([
    { serviceName: "Classic Haircut", price: "€15" },
    { serviceName: "Skin Fade", price: "€18" },
    { serviceName: "Kids Haircut", price: "€10" },
    { serviceName: "Beard Trim", price: "€8" },
    { serviceName: "Beard Shape & Line-up", price: "€12" },
    { serviceName: "Hot Towel Shave", price: "€15" },
    { serviceName: "Haircut + Beard", price: "€22" },
    { serviceName: "Full Service (Cut, Beard, Shave)", price: "€30" },
  ]);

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

  //---------------------------------------------------------\\
  // useEffect(() => {
  //     (async () => {
  //         try {
  //             const data = await getTakenTimes();
  //             setTakenTimes(data.times ?? []);
  //             const serviceData = await getServices();
  //             setServices(serviceData.services);

  //         } catch (err) {
  //             console.log(err);
  //             toast("Failed to load booking information, try again later", { className: "errorToast", progressClassName: "errorProgress" });
  //         }
  //     })();
  // }, []);

  const timeSlots = TIME_SLOTS.map((time) => {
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

  // async function handleConfirmAppointment(event) {
  //     event.preventDefault();

  //     const appointmentFields = [
  //         selectedService,
  //         selectedDate,
  //         selectedTime,
  //         fullname,
  //         phone,
  //     ];

  //     if (appointmentFields.some((field) => !field || field.trim() === "")) {
  //         toast("ERROR: one or more required fields is empty", { className: "errorToast", progressClassName: "errorProgress" });
  //         return;
  //     }

  //     const appointmentBody = {
  //         fullname: fullname,
  //         phone: phone,
  //         email: email,
  //         service: selectedService,
  //         time: selectedTime,
  //         date: selectedDate,
  //         details: details
  //     }

  //     postAppointment(appointmentBody);
  // }

  //phone search functions
  // async function handleSearchByPhone() {
  //     setShowAppointments(true)
  //     try {
  //         const foundAppointments = await getByPhone(searchPhone);
  //         console.log("found appointments search: ", foundAppointments.appointments);
  //         setAppointmentsByPhone([...foundAppointments.appointments]);

  //     } catch (err) {
  //         throw new Error("failed to load appointments array", { cause: err });
  //     }
  // }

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
          //onSearch={handleSearchByPhone}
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

        <form>
          {" "}
          {/**onSubmit={handleConfirmAppointment} */}
          <div className={styles.booking_page_service_section}>
            <p className={styles.booking_page_eyebrow}>CHOOSE A SERVICE</p>
            <div className={styles.booking_page_service_grid}>
              {services.length > 0 ? (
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
              {timeSlots.map((slot, index) => (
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
              ))}
            </div>
          </div>
          <div className={styles.booking_page_details_section}>
            <p className={styles.booking_page_eyebrow}>YOUR DETAILS</p>

            <div className={styles.booking_page_details_fields}>
              <div className={styles.booking_page_name_phone_fields}>
                <input
                  type="text"
                  onChange={(e) => {
                    setFullname(e.target.value);
                  }}
                  placeholder="Full Name"
                  required
                />
                <input
                  type="tel"
                  onChange={(e) => {
                    setPhone(e.target.value);
                  }}
                  placeholder="Phone Number"
                  required
                />
              </div>
              <input
                className={styles.booking_page_email_input}
                onChange={(e) => {
                  setEmail(e.target.value);
                }}
                type="email"
                placeholder="Email Address (Optional)"
              />
              <textarea
                className={styles.booking_page_message_input}
                maxLength="400"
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
          >
            CONFIRM APPOINTMENT
          </button>
        </form>
      </section>
    </div>
  );
}
