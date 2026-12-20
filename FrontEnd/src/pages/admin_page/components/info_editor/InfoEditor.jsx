import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDataStore } from "../../../../store/useDataStore.js";
import InfoEditorForm from "./InfoEditorForm.jsx";
import InfoEditorLogin from "./InfoEditorLogin.jsx";
import styles from "./InfoEditor.module.css";

export default function InfoEditor({ onUnsavedChangesChange }) {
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
  const [savedInfo, setSavedInfo] = useState(null);
  const [pendingDrafts, setPendingDrafts] = useState({
    schedule: false,
    preset: false,
  });
  const hasPendingDraft = pendingDrafts.schedule || pendingDrafts.preset;

  useEffect(() => {
    refreshSession().catch((error) => {
      toast.error(error.message || "Failed to restore administrator session");
    });
  }, [refreshSession]);

  useEffect(() => {
    if (!authReady || authUser?.role !== "admin") return;
    fetchInfo().catch((error) => {
      toast.error(error.message || "Failed to load business information");
    }).then((loadedInfo) => {
      if (loadedInfo !== undefined) {
        setSavedInfo(loadedInfo || useDataStore.getState().info);
      }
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

  const updatePendingDraft = useCallback((draftType, isPending) => {
    setPendingDrafts((current) => ({ ...current, [draftType]: isPending }));
  }, []);

  const saveChanges = useCallback(async () => {
    if (hasPendingDraft) {
      toast.error("Finish or cancel the opening-hours draft before saving.");
      return false;
    }
    try {
      const saved = await saveInfo(useDataStore.getState().info);
      setSavedInfo(saved);
      toast("Business information saved", {
        className: "successToast",
        progressClassName: "successProgress",
      });
      return true;
    } catch (error) {
      toast(error.message || "Failed to save business information", {
        className: "errorToast",
        progressClassName: "errorProgress",
      });
      return false;
    }
  }, [hasPendingDraft, saveInfo]);

  const discardChanges = useCallback(() => {
    if (!savedInfo) return;
    for (const field of [
      "contact",
      "location",
      "preset",
      "presets",
      "workTime",
      "extra",
    ]) {
      setInfoField("root", field, savedInfo[field]);
    }
  }, [savedInfo, setInfoField]);

  const isDirty =
    hasPendingDraft ||
    (savedInfo !== null && JSON.stringify(info) !== JSON.stringify(savedInfo));

  useEffect(() => {
    onUnsavedChangesChange?.({
      dirty: isDirty,
      saveChanges,
      discardChanges,
    });
  }, [discardChanges, isDirty, onUnsavedChangesChange, saveChanges]);

  function handleSubmit(event) {
    event.preventDefault();
    saveChanges();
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
      onDraftChange={updatePendingDraft}
      onSubmit={handleSubmit}
    />
  );
}
