import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useDataStore } from "../../../../store/useDataStore.js";
import AddService from "./AddService.jsx";
import DeleteService from "./DeleteService.jsx";
import EditService from "./EditService.jsx";
import styles from "./ServicesEditor.module.css";

const actions = ["add", "edit", "delete"];

export default function ServicesEditor() {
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
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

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

  async function handleCreate(service, files) {
    try {
      const created = await createService(service, files);
      setSelectedService(created);
      setActiveAction("edit");
      toast.success("Service created");
    } catch (error) {
      toast.error(error.message || "Failed to create service");
    }
  }

  async function handleUpdate(service, files) {
    try {
      const updated = await updateService(
        selectedService._id,
        service,
        files,
      );
      setSelectedService(updated);
      toast.success("Service updated");
    } catch (error) {
      toast.error(error.message || "Failed to update service");
    }
  }

  async function handleDelete() {
    try {
      await deleteService(selectedService._id);
      setActiveAction("edit");
      toast.success("Service deleted");
    } catch (error) {
      toast.error(error.message || "Failed to delete service");
    }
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
        <span>Add, edit, or remove services and their images.</span>
        <button
          type="button"
          className={styles.sign_out}
          onClick={() => logoutUser().catch((error) => toast.error(error.message))}
        >
          Sign out
        </button>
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
                <button
                  type="button"
                  key={service._id}
                  className={`${styles.service_card} ${
                    selectedService?._id === service._id
                      ? styles.service_card_selected
                      : ""
                  }`}
                  onClick={() => {
                    setSelectedService(service);
                    setActiveAction("edit");
                  }}
                >
                  {service.mainImage?.url ? (
                    <img src={service.mainImage.url} alt="" />
                  ) : (
                    <div className={styles.image_placeholder}>No image</div>
                  )}
                  <span className={styles.service_card_content}>
                    <strong>{service.headline}</strong>
                    <span>€{service.price} · {service.time} min</span>
                  </span>
                </button>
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
                onClick={() => setActiveAction(action)}
              >
                {action}
              </button>
            ))}
          </div>

          {activeAction === "add" ? (
            <AddService
              onCreate={handleCreate}
              saving={servicesLoading}
              onCancel={() => setActiveAction("edit")}
            />
          ) : null}
          {activeAction === "edit" ? (
            selectedService ? (
              <EditService
                key={selectedService._id}
                service={selectedService}
                onUpdate={handleUpdate}
                saving={servicesLoading}
              />
            ) : (
              <p className={styles.empty_selection}>Select a service to edit.</p>
            )
          ) : null}
          {activeAction === "delete" ? (
            selectedService ? (
              <DeleteService
                service={selectedService}
                onDelete={handleDelete}
                onCancel={() => setActiveAction("edit")}
                deleting={servicesLoading}
              />
            ) : (
              <p className={styles.empty_selection}>Select a service to delete.</p>
            )
          ) : null}
        </section>
      </div>
    </div>
  );
}
