import { useState } from "react";
import styles from "./ServicesEditor.module.css";
import Button1 from "../../../../components/general/buttons/Button1";
import AddService from "./AddService";
import EditService from "./EditService";
import DeleteService from "./DeleteService";

export default function ServicesEditor() {
  const [editAction, setEditAction] = useState(null);

  return (
    <div className={styles.editor}>
      <div className={styles.edit_buttons_container}>
        <Button1 name="add" setActive={setEditAction} />
        <Button1 name="edit" setActive={setEditAction} />
        <Button1 name="delete" setActive={setEditAction} />
      </div>

      {editAction === "add" ? <AddService /> : null}
      {editAction === "edit" ? <EditService /> : null}
      {editAction === "delete" ? <DeleteService /> : null}

      <div className={styles.showcase_container}>
        <h4>Services Showcase</h4>
      </div>
    </div>
  );
}
