import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDataStore } from "../../../../store/useDataStore.js";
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

const days = [
  ["monday", "Monday"],
  ["tuesday", "Tuesday"],
  ["wednesday", "Wednesday"],
  ["thursday", "Thursday"],
  ["friday", "Friday"],
  ["saturday", "Saturday"],
  ["sunday", "Sunday"],
];

export default function InfoEditor() {
  const authUser = useDataStore((state) => state.authUser);
  const authReady = useDataStore((state) => state.authReady);
  const authLoading = useDataStore((state) => state.authLoading);
  const authError = useDataStore((state) => state.authError);
  const loginUser = useDataStore((state) => state.loginUser);
  const refreshSession = useDataStore((state) => state.refreshSession);
  const logoutUser = useDataStore((state) => state.logoutUser);
  const info = useDataStore((state) => state.info);
  const infoLoading = useDataStore((state) => state.infoLoading);
  const infoSaving = useDataStore((state) => state.infoSaving);
  const fetchInfo = useDataStore((state) => state.fetchInfo);
  const saveInfo = useDataStore((state) => state.saveInfo);
  const setInfoField = useDataStore((state) => state.setInfoField);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mainImageFile, setMainImageFile] = useState(null);

  useEffect(() => {
    refreshSession().catch((error) => {
      toast.error(error.message || "Failed to restore administrator session");
    });
  }, [refreshSession]);

  useEffect(() => {
    if (!authReady || authUser?.role !== "admin") return;
    fetchInfo().catch((error) => {
      toast.error(error.message || "Failed to load business information");
    });
  }, [authReady, authUser, fetchInfo]);

  function update(section, field) {
    return (event) => {
      const value =
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value;
      setInfoField(section, field, value);
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    try {
      await saveInfo(info, { mainImage: mainImageFile });
      setMainImageFile(null);
      toast("Business information saved", {
        className: "successToast",
        progressClassName: "successProgress",
      });
    } catch (error) {
      toast(error.message || "Failed to save business information", {
        className: "errorToast",
        progressClassName: "errorProgress",
      });
    }
  }

  async function handleLogin(event) {
    event.preventDefault();
    try {
      const user = await loginUser(email, password);
      if (user.role !== "admin") {
        await logoutUser();
        toast.error("Administrator access is required");
        return;
      }
      setPassword("");
    } catch (error) {
      toast.error(error.message || "Sign-in failed");
    }
  }

  if (!authReady) {
    return (
      <div className={styles.status_message}>
        Checking administrator session...
      </div>
    );
  }

  if (!authUser || authUser.role !== "admin") {
    return (
      <div className={styles.editor}>
        <header className={styles.editor_header}>
          <p>ADMINISTRATION</p>
          <h1>Admin sign in</h1>
          <span>
            Sign in with an administrator account to edit business information.
          </span>
        </header>
        <form className={styles.login_form} onSubmit={handleLogin}>
          <label>
            Email
            <input
              className={styles.info_input}
              type="email"
              autoComplete="username"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          <label>
            Password
            <input
              className={styles.info_input}
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </label>
          {authError && <p role="alert">{authError}</p>}
          <button
            type="submit"
            className={styles.save_button}
            disabled={authLoading}
          >
            {authLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  if (infoLoading) {
    return (
      <p className={styles.status_message}>Loading business information...</p>
    );
  }

  return (
    <form className={styles.editor} onSubmit={handleSubmit}>
      <header className={styles.editor_header}>
        <p>ADMINISTRATION</p>
        <h1>Edit information</h1>
        <span>
          Manage your contact details, social links, and opening hours.
        </span>
      </header>

      <div className={styles.info_container}>
        <section className={styles.image_editor}>
          <h2>Main business image</h2>
          <div className={styles.image_preview}>
            {mainImageFile ? (
              <p>{mainImageFile.name} selected</p>
            ) : info.mainImage?.url ? (
              <img src={info.mainImage.url} alt="Business main image" />
            ) : (
              <p>No main image</p>
            )}
          </div>
          <div className={styles.image_controls}>
            <label className={styles.save_button}>
              Choose main image
              <input
                type="file"
                accept="image/*"
                hidden
                onChange={(event) =>
                  setMainImageFile(event.target.files?.[0] || null)
                }
              />
            </label>
            {(info.mainImage?.url || mainImageFile) && (
              <button
                type="button"
                className={styles.image_remove_button}
                onClick={() => {
                  setMainImageFile(null);
                  setInfoField("root", "mainImage", { url: "", publicId: "" });
                }}
              >
                Remove main image
              </button>
            )}
            {mainImageFile && <span>{mainImageFile.name}</span>}
          </div>
        </section>

        <div className={styles.contact_info_container}>
          <section className={styles.personal_info}>
            <h2>Contact &amp; location</h2>
            <label>
              Name
              <input
                className={styles.info_input}
                name="name"
                type="text"
                value={info.contact.name}
                onChange={update("contact", "name")}
                required
              />
            </label>
            <label>
              Phone
              <input
                className={styles.info_input}
                name="phone"
                type="tel"
                value={info.contact.phone}
                onChange={update("contact", "phone")}
                required
              />
            </label>
            <label>
              Email
              <input
                className={styles.info_input}
                name="email"
                type="email"
                value={info.contact.email}
                onChange={update("contact", "email")}
                required
              />
            </label>
            <label>
              Street
              <input
                className={styles.info_input}
                name="street"
                type="text"
                value={info.location.street}
                onChange={update("location", "street")}
                required
              />
            </label>
            <label>
              City
              <input
                className={styles.info_input}
                name="city"
                type="text"
                value={info.location.city}
                onChange={update("location", "city")}
                required
              />
            </label>
            <label>
              Postal code
              <input
                className={styles.info_input}
                name="postal"
                type="text"
                value={info.location.postal}
                onChange={update("location", "postal")}
                required
              />
            </label>
          </section>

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
        </div>

        <section className={styles.worktime_info}>
          <div className={styles.worktime_heading}>
            <h2>Opening hours</h2>
            <p>Add opening and closing times, or mark the day closed.</p>
          </div>
          {days.map(([day, label]) => (
            <div className={styles.day_container} key={day}>
              <label className={styles.day_label} htmlFor={`${day}-open`}>
                {label}
              </label>
              <input
                className={styles.worktime_input}
                id={`${day}-open`}
                aria-label={`${label} opening time`}
                type="time"
                value={info.workTime[day].openTime}
                onChange={(event) =>
                  setInfoField("workTime", day, {
                    ...info.workTime[day],
                    openTime: event.target.value,
                  })
                }
                disabled={!info.workTime[day].isOpen}
              />
              <input
                className={styles.worktime_input}
                aria-label={`${label} closing time`}
                type="time"
                value={info.workTime[day].closeTime}
                onChange={(event) =>
                  setInfoField("workTime", day, {
                    ...info.workTime[day],
                    closeTime: event.target.value,
                  })
                }
                disabled={!info.workTime[day].isOpen}
              />
              <label className={styles.open_checkbox}>
                <input
                  type="checkbox"
                  checked={info.workTime[day].isOpen}
                  onChange={(event) =>
                    setInfoField("workTime", day, {
                      ...info.workTime[day],
                      isOpen: event.target.checked,
                    })
                  }
                />
                Open
              </label>
            </div>
          ))}
        </section>

        <section className={styles.showcase_container}>
          <label htmlFor="business-extra">Additional information</label>
          <textarea
            id="business-extra"
            className={styles.info_input}
            value={info.extra}
            onChange={update("root", "extra")}
            maxLength={1000}
            rows={4}
          />
        </section>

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
