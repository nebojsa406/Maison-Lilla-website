import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useDataStore } from "../../../../store/useDataStore.js";
import AddService from "./AddService.jsx";
import EditService from "./EditService.jsx";
import styles from "./ServicesEditor.module.css";

const actions = ["add", "edit"];

export default function ServicesEditor({ onUnsavedChangesChange }) {
  const authUser = useDataStore((state) => state.authUser);
  const authReady = useDataStore((state) => state.authReady);
  const authLoading = useDataStore((state) => state.authLoading);
  const authError = useDataStore((state) => state.authError);
  const loginUser = useDataStore((state) => state.loginUser);
  const refreshSession = useDataStore((state) => state.refreshSession);
  const logoutUser = useDataStore((state) => state.logoutUser);
  const services = useDataStore((state) => state.services);
  const selectedService = useDataStore((state) => state.selectedService);
  const servicesLoading = useDataStore((state) => state.servicesLoading);
  const fetchServices = useDataStore((state) => state.fetchServices);
  const createService = useDataStore((state) => state.createService);
  const updateService = useDataStore((state) => state.updateService);
  const deleteService = useDataStore((state) => state.deleteService);
  const setSelectedService = useDataStore((state) => state.setSelectedService);

  const [activeAction, setActiveAction] = useState("edit");
  const serviceFormChanges = useRef({ dirty: false });
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const reportServiceFormChanges = useCallback((changeState) => {
    serviceFormChanges.current = changeState;
    onUnsavedChangesChange?.(changeState);
  }, [onUnsavedChangesChange]);

  async function confirmServiceFormNavigation() {
    const changeState = serviceFormChanges.current;
    if (!changeState.dirty) return true;

    const shouldSave = window.confirm(
      "Save changes before leaving this service? Choose OK to save, or Cancel to discard.",
    );
    if (shouldSave && !(await changeState.saveChanges?.())) return false;
    if (!shouldSave) {
      serviceFormChanges.current = { dirty: false };
      onUnsavedChangesChange?.({ dirty: false });
    }
    return true;
  }

  useEffect(() => {
    refreshSession().catch((error) => toast.error(error.message));
  }, [refreshSession]);

  useEffect(() => {
    if (authReady && authUser?.role === "admin") {
      fetchServices().catch((error) => toast.error(error.message));
    }
  }, [authReady, authUser, fetchServices]);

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

  const handleCreate = useCallback(async (service, files) => {
    try {
      const created = await createService(service, files);
      setSelectedService(created);
      reportServiceFormChanges({ dirty: false });
      setActiveAction("edit");
      toast.success("Service created");
      return created;
    } catch (error) {
      toast.error(error.message || "Failed to create service");
      return false;
    }
  }, [createService, reportServiceFormChanges, setSelectedService]);

  const handleUpdate = useCallback(async (service, files) => {
    try {
      const updated = await updateService(
        selectedService._id,
        service,
        files,
      );
      setSelectedService(updated);
      toast.success("Service updated");
      return updated;
    } catch (error) {
      toast.error(error.message || "Failed to update service");
      return false;
    }
  }, [selectedService, setSelectedService, updateService]);

  async function handleDelete(service) {
    try {
      await deleteService(service._id);
      if (
        activeAction === "edit" &&
        selectedService?._id === service._id
      ) {
        reportServiceFormChanges({ dirty: false });
      }
      toast.success("Service deleted");
    } catch (error) {
      toast.error(error.message || "Failed to delete service");
    }
  }

  async function requestDeleteService(service) {
    const deletingCurrentEdit =
      activeAction === "edit" && selectedService?._id === service._id;
    const unsavedWarning =
      deletingCurrentEdit && serviceFormChanges.current.dirty
        ? " Any unsaved changes to this service will also be lost."
        : "";

    if (
      !window.confirm(
        `Delete "${service.title || service.headline}"? This permanently removes the service collection and its uploaded images.${unsavedWarning}`,
      )
    ) {
      return;
    }

    await handleDelete(service);
  }

  if (!authReady) {
    return (
      <div className={styles.editor}>
        <p>Checking administrator session...</p>
      </div>
    );
  }

  if (!authUser || authUser.role !== "admin") {
    return (
      <div className={styles.editor}>
        <header className={styles.header}>
          <p>ADMINISTRATION</p>
          <h1>Admin sign in</h1>
          <span>Sign in with an administrator account to manage services.</span>
        </header>
        <form className={styles.login_form} onSubmit={handleLogin}>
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
          <button
            type="submit"
            className={styles.action_button}
            disabled={authLoading}
          >
            {authLoading ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className={styles.editor}>
      <header className={styles.header}>
        <p>ADMINISTRATION</p>
        <h1>Manage services</h1>
        <span>Add, edit, or remove service collections, bookable services, and their images.</span>
      </header>

      <div className={styles.workspace}>
        <section className={styles.service_list_panel}>
          <div className={styles.panel_heading}>
            <h2>Services</h2>
            <span>{services.length}</span>
          </div>
          {servicesLoading && services.length === 0 ? (
            <p className={styles.muted}>Loading services...</p>
          ) : services.length === 0 ? (
            <p className={styles.muted}>No services yet. Add your first service.</p>
          ) : (
            <div className={styles.service_list}>
              {services.map((service) => (
                <article
                  key={service._id}
                  className={`${styles.service_card} ${
                    selectedService?._id === service._id
                      ? styles.service_card_selected
                      : ""
                  }`}
                >
                  <button
                    type="button"
                    className={styles.service_card_select}
                    aria-pressed={selectedService?._id === service._id}
                    onClick={async () => {
                      if (!(await confirmServiceFormNavigation())) return;
                      setSelectedService(service);
                      setActiveAction("edit");
                    }}
                  >
                    {service.mainImageUrl || service.mainImage?.url ? (
                    <img src={service.mainImageUrl || service.mainImage.url} alt="" />
                    ) : (
                      <div className={styles.image_placeholder}>No image</div>
                    )}
                    <span className={styles.service_card_content}>
                      <strong>{service.title || service.headline}</strong>
                      <span>{service.services?.length || (service.headline ? 1 : 0)} bookable services</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    className={styles.service_delete_button}
                    aria-label={`Delete ${service.title || service.headline}`}
                    title={`Delete ${service.title || service.headline}`}
                    disabled={servicesLoading}
                    onClick={() => requestDeleteService(service)}
                  >
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 24 24"
                      width="16"
                      height="16"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />
                    </svg>
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        <section className={styles.editor_panel}>
          <div className={styles.action_tabs} role="tablist" aria-label="Service actions">
            {actions.map((action) => (
              <button
                type="button"
                role="tab"
                aria-selected={activeAction === action}
                className={`${styles.action_tab} ${
                  activeAction === action ? styles.action_tab_active : ""
                }`}
                key={action}
                onClick={async () => {
                  if (action === activeAction) return;
                  if (await confirmServiceFormNavigation()) {
                    setActiveAction(action);
                  }
                }}
              >
                {action}
              </button>
            ))}
          </div>

          {activeAction === "add" ? (
            <AddService
              onCreate={handleCreate}
              saving={servicesLoading}
              onCancel={async () => {
                if (await confirmServiceFormNavigation()) {
                  setActiveAction("edit");
                }
              }}
              onUnsavedChangesChange={reportServiceFormChanges}
            />
          ) : null}
          {activeAction === "edit" ? (
            selectedService ? (
              <EditService
                key={selectedService._id}
                service={selectedService}
                onUpdate={handleUpdate}
                saving={servicesLoading}
                onUnsavedChangesChange={reportServiceFormChanges}
              />
            ) : (
              <p className={styles.empty_selection}>Select a service to edit.</p>
            )
          ) : null}
        </section>
      </div>
    </div>
  );
}
