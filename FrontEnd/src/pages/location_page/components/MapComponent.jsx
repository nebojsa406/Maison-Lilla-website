import styles from "./MapComponent.module.css";

export default function MapComponent() {
  return (
    <div className={styles.map}>
      <div style={{ width: "100%", overflow: "hidden" }}>
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d1282.3439230732213!2d19.253707425777893!3d42.43178570128319!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x134debfbeb64378f%3A0xc46f9650b7329885!2zTGp1Ym92acSH!5e0!3m2!1sen!2ssi!4v1793600303819!5m2!1sen!2ssi"
          width="100%"
          height="500"
          style={{
            border: 0,
            filter: "grayscale(90%)",
          }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="strict-origin-when-cross-origin"
          title="Google Maps location"
        />
      </div>
    </div>
  );
}
