import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDataStore } from "../../../../store/useDataStore.js";
import InfoEditorForm from "./InfoEditorForm.jsx";
import InfoEditorLogin from "./InfoEditorLogin.jsx";
import styles from "./InfoEditor.module.css";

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
      await saveInfo(info);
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
      <InfoEditorLogin
        email={email}
        password={password}
        authError={authError}
        authLoading={authLoading}
        onEmailChange={setEmail}
        onPasswordChange={setPassword}
        onSubmit={handleLogin}
      />
    );
  }

  if (infoLoading) {
    return (
      <p className={styles.status_message}>Loading business information...</p>
    );
  }

  return (
    <InfoEditorForm
      info={info}
      infoSaving={infoSaving}
      setInfoField={setInfoField}
      update={update}
      onSubmit={handleSubmit}
    />
  );
}
