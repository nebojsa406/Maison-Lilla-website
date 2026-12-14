import styles from "./ServiceForm.module.css";
import editorStyles from "./ServicesEditor.module.css";

export default function DeleteService({
  service,
  onDelete,
  onCancel,
  deleting,
}) {
  return (
    <div className={styles.delete_panel}>
      <div>
        <h2>Delete service</h2>
        <p>This action permanently removes the service and its uploaded images.</p>
      </div>
      <div className={styles.delete_summary}>
        {service.mainImage?.url && (
          <img src={service.mainImage.url} alt="" />
        )}
        <div>
          <strong>{service.headline}</strong>
          <span>
            €{service.price} · {service.time} minutes
          </span>
        </div>
      </div>
      <div className={styles.form_actions}>
        <button
          type="button"
          className={editorStyles.action_button}
          onClick={onCancel}
          disabled={deleting}
        >
          Cancel
        </button>
        <button
          type="button"
          className={`${editorStyles.action_button} ${editorStyles.action_button_danger}`}
          onClick={onDelete}
          disabled={deleting}
        >
          {deleting ? "Deleting..." : "Delete service"}
        </button>
      </div>
    </div>
  );
}
