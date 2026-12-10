import { useState } from "react";
import styles from "./AdminPage.module.css";

import Button1 from "../../components/general/buttons/Button1";

import InfoEditor from "./components/info_editor/InfoEditor";
import LocationEditor from "./components/location_editor/LocationEditor";
import ServicesEditor from "./components/services_editor/ServicesEditor";
import AppointmentEditor from "./components/appointments_editor/AppointmentEditor";

export default function AdminPage() {
  const [activeEdit, setActiveEdit] = useState(null);

  return (
    <div className={styles.admin_page}>
      <div className={styles.buttons_container}>
        <Button1 name="location" setActive={setActiveEdit} />
        <Button1 name="info" setActive={setActiveEdit} />
        <Button1 name="services" setActive={setActiveEdit} />
        <Button1 name="appointments" setActive={setActiveEdit} />
      </div>

      {activeEdit === "info" ? <InfoEditor /> : null}
      {activeEdit === "location" ? <LocationEditor /> : null}
      {activeEdit === "services" ? <ServicesEditor /> : null}
      {activeEdit === "appointments" ? <AppointmentEditor /> : null}
    </div>
  );
}
