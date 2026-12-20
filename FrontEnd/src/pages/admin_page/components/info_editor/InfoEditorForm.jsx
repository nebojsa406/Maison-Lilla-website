import AdditionalInfoSection from "./AdditionalInfoSection.jsx";
import ContactInfoSection from "./ContactInfoSection.jsx";
import OpeningHoursSection from "./OpeningHoursSection.jsx";
import SocialMediaSection from "./SocialMediaSection.jsx";
import styles from "./InfoEditor.module.css";

export default function InfoEditorForm({
  info,
  infoSaving,
  setInfoField,
  update,
  onSubmit,
  onDraftChange,
}) {
  return (
    <form className={styles.editor} onSubmit={onSubmit}>
      <header className={styles.editor_header}>
        <p>ADMINISTRATION</p>
        <h1>Edit information</h1>
        <span>
          Manage your contact details, social links, and weekly opening hours.
        </span>
      </header>

      <div className={styles.info_container}>
        <div className={styles.contact_info_container}>
          <ContactInfoSection info={info} update={update} />
          <SocialMediaSection info={info} update={update} />
        </div>
        <OpeningHoursSection
          info={info}
          setInfoField={setInfoField}
          onDraftChange={onDraftChange}
        />
        <AdditionalInfoSection info={info} update={update} />
        <button
          type="submit"
          className={styles.save_button}
          disabled={infoSaving}
        >
          {infoSaving ? "Saving..." : "Save information"}
        </button>
      </div>
    </form>
  );
}
