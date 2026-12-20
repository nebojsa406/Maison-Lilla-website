import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useBlocker } from "react-router-dom";
import { useDataStore } from "../../store/useDataStore.js";
import styles from "./AdminPage.module.css";

import Button1 from "../../components/general/buttons/Button1";

import InfoEditor from "./components/info_editor/InfoEditor";
import LocationEditor from "./components/location_editor/LocationEditor";
import ServicesEditor from "./components/services_editor/ServicesEditor";
import AppointmentEditor from "./components/appointments_editor/AppointmentEditor";

export default function AdminPage() {
  const [activeEdit, setActiveEdit] = useState(null);
  const [unsavedEditor, setUnsavedEditor] = useState({ dirty: false });
  const [pendingEdit, setPendingEdit] = useState(null);
  const [savingBeforeLeave, setSavingBeforeLeave] = useState(false);
  const blocker = useBlocker(unsavedEditor.dirty);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const authUser = useDataStore((state) => state.authUser);
  const authReady = useDataStore((state) => state.authReady);
  const authLoading = useDataStore((state) => state.authLoading);
  const authError = useDataStore((state) => state.authError);
  const loginUser = useDataStore((state) => state.loginUser);
  const refreshSession = useDataStore((state) => state.refreshSession);
  const logoutUser = useDataStore((state) => state.logoutUser);

  const reportUnsavedChanges = useCallback((editorState) => {
    setUnsavedEditor(editorState);
  }, []);

  useEffect(() => {
    refreshSession().catch((error) => {
      toast.error(error.message || "Failed to restore administrator session");
    });
  }, [refreshSession]);

  useEffect(() => {
    if (!unsavedEditor.dirty) return undefined;
    const warnBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warnBeforeUnload);
    return () => window.removeEventListener("beforeunload", warnBeforeUnload);
  }, [unsavedEditor.dirty]);

  function selectEditor(name) {
    const nextEdit = activeEdit === name ? null : name;
    if (nextEdit === activeEdit) return;
    if (unsavedEditor.dirty) {
      setPendingEdit({ nextEdit });
      return;
    }
    setActiveEdit(nextEdit);
  }

  function requestLogout() {
    if (unsavedEditor.dirty) {
      setPendingEdit({ nextEdit: activeEdit, logout: true });
      return;
    }
    logoutUser().catch((error) => toast.error(error.message));
  }

  async function saveAndLeaveEditor() {
    if (!unsavedEditor.saveChanges || savingBeforeLeave) return;
    setSavingBeforeLeave(true);
    try {
      const saved = await unsavedEditor.saveChanges();
      if (!saved) return;
      if (blocker.state === "blocked") {
        blocker.proceed();
      } else if (pendingEdit.logout) {
        await logoutUser();
      } else {
        setActiveEdit(pendingEdit.nextEdit);
      }
      setPendingEdit(null);
      setUnsavedEditor({ dirty: false });
    } catch (error) {
      toast.error(error.message || "Failed to leave the editor");
    } finally {
      setSavingBeforeLeave(false);
    }
  }

  function leaveEditorWithoutSaving() {
    unsavedEditor.discardChanges?.();
    if (blocker.state === "blocked") {
      blocker.proceed();
    } else if (pendingEdit.logout) {
      logoutUser().catch((error) => toast.error(error.message));
    } else {
      setActiveEdit(pendingEdit.nextEdit);
    }
    setPendingEdit(null);
    setUnsavedEditor({ dirty: false });
  }

  function stayInEditor() {
    if (blocker.state === "blocked") blocker.reset();
    setPendingEdit(null);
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
      <div className={styles.admin_page}>
        <p className={styles.status_message}>Checking administrator session...</p>
      </div>
    );
  }

  if (!authUser || authUser.role !== "admin") {
    return (
      <div className={styles.admin_page}>
        <section className={styles.login_panel}>
          <p>ADMINISTRATION</p>
          <h1>Admin sign in</h1>
          <span>Sign in with an administrator account to continue.</span>
          <form onSubmit={handleLogin}>
            <label>
              Email
              <input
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
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
            {authError && <p role="alert">{authError}</p>}
            <button type="submit" disabled={authLoading}>
              {authLoading ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className={styles.admin_page}>
      <button
        type="button"
        className={styles.sign_out}
        onClick={requestLogout}
      >
        Sign out
      </button>
      <div className={styles.buttons_container}>
        <Button1
          name="location"
          onSelect={selectEditor}
          active={activeEdit === "location"}
        />
        <Button1
          name="info"
          onSelect={selectEditor}
          active={activeEdit === "info"}
        />
        <Button1
          name="services"
          onSelect={selectEditor}
          active={activeEdit === "services"}
        />
        <Button1
          name="appointments"
          onSelect={selectEditor}
          active={activeEdit === "appointments"}
        />
      </div>

      {activeEdit === "info" ? (
        <InfoEditor onUnsavedChangesChange={reportUnsavedChanges} />
      ) : null}
      {activeEdit === "location" ? (
        <LocationEditor
          onUnsavedChangesChange={reportUnsavedChanges}
        />
      ) : null}
      {activeEdit === "services" ? (
        <ServicesEditor
          onUnsavedChangesChange={reportUnsavedChanges}
        />
      ) : null}
      {activeEdit === "appointments" ? <AppointmentEditor /> : null}

      {(pendingEdit !== null || blocker.state === "blocked") && (
        <div className={styles.leave_dialog_backdrop}>
          <section
            className={styles.leave_dialog}
            role="dialog"
            aria-modal="true"
            aria-labelledby="leave-editor-title"
          >
            <h2 id="leave-editor-title">Save your changes?</h2>
            <p>You have unsaved changes in this editor.</p>
            <div className={styles.leave_dialog_actions}>
              <button
                type="button"
                onClick={saveAndLeaveEditor}
                disabled={savingBeforeLeave || !unsavedEditor.saveChanges}
              >
                {savingBeforeLeave ? "Saving..." : "Save and leave"}
              </button>
              <button
                type="button"
                onClick={leaveEditorWithoutSaving}
                disabled={savingBeforeLeave}
              >
                Leave without saving
              </button>
              <button
                type="button"
                onClick={stayInEditor}
                disabled={savingBeforeLeave}
              >
                Stay here
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
