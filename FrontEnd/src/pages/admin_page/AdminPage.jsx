import { useState } from "react";
import styles from "./AdminPage.module.css";
import AppointmentEditor from "./components/appointments_editor/AppointmentEditor";

export default function AdminPage() {
  const [activeEdit, setActiveEdit] = useState(null);

  return (
    <div className={styles.admin_page}>
      <h1>HALLOOOOO</h1>
      <div className={styles.edit_buttons_container}>
        <EditButton name="hero" setActive={setActiveEdit} />
        <EditButton name="location" setActive={setActiveEdit} />
        <EditButton name="gallery" setActive={setActiveEdit} />
        <EditButton name="services" setActive={setActiveEdit} />
        <EditButton name="booking" setActive={setActiveEdit} />
      </div>

      {activeEdit === "hero" ? <HeroEdit /> : null}
      {activeEdit === "location" ? <LocationEdit /> : null}
      {activeEdit === "gallery" ? <GalleryEdit /> : null}
      {activeEdit === "services" ? <ServicesEdit /> : null}
      {activeEdit === "booking" ? <BookingEdit /> : null}

      <div>
        <h3>Appointments</h3>
        <AppointmentEditor />
      </div>
    </div>
  );
}

// ----------------------------------

function EditButton({ name, setActive }) {
  return (
    <button
      className={styles.edit_button}
      onClick={() => setActive((prev) => (prev === name ? null : name))}
    >
      {name}
    </button>
  );
}

// ----------------------------------
