import styles from "./InfoEditor.module.css";

const socialFields = [
  ["tiktok", "TikTok"],
  ["youtube", "YouTube"],
  ["instagram", "Instagram"],
  ["facebook", "Facebook"],
  ["x", "X"],
  ["linkedin", "LinkedIn"],
  ["reddit", "Reddit"],
  ["snapchat", "Snapchat"],
  ["pintrest", "Pinterest"],
];

export default function SocialMediaSection({ info, update }) {
  return (
    <section className={styles.social_media_info}>
      <h2>Social media</h2>
      {socialFields.map(([field, label]) => (
        <label key={field}>
          {label}
          <input
            className={styles.info_input}
            name={field}
            type="url"
            value={info.contact[field]}
            onChange={update("contact", field)}
            placeholder="https://"
          />
        </label>
      ))}
    </section>
  );
}
