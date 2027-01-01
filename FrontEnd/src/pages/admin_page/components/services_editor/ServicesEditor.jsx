import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useDataStore } from "../../../../store/useDataStore.js";
import ServiceForm from "./ServiceForm.jsx";
import ServiceListForm from "./ServiceListForm.jsx";
import styles from "./ServicesEditor.module.css";

function getOfferings(serviceList) {
  if (Array.isArray(serviceList.services)) return serviceList.services;
  return serviceList.headline ? [serviceList] : [];
}

export default function ServicesEditor({ onUnsavedChangesChange }) {
  const authUser = useDataStore((state) => state.authUser);
  const authReady = useDataStore((state) => state.authReady);
  const authLoading = useDataStore((state) => state.authLoading);
  const authError = useDataStore((state) => state.authError);
  const loginUser = useDataStore((state) => state.loginUser);
  const refreshSession = useDataStore((state) => state.refreshSession);
  const logoutUser = useDataStore((state) => state.logoutUser);
  const services = useDataStore((state) => state.services);
  const selectedServiceList = useDataStore((state) => state.selectedService);
  const servicesLoading = useDataStore((state) => state.servicesLoading);
  const fetchServices = useDataStore((state) => state.fetchServices);
  const updateService = useDataStore((state) => state.updateService);
  const setSelectedServiceList = useDataStore((state) => state.setSelectedService);

  const [activeOffering, setActiveOffering] = useState(null);
  const serviceFormChanges = useRef({ dirty: false });
  const newOfferingCounter = useRef(0);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const selectedOfferings = useMemo(
    () =>
      selectedServiceList
        ? getOfferings(selectedServiceList)
        : [],
    [selectedServiceList],
  );
  const activeOfferingForList = useMemo(() => {
    if (
      activeOffering?.parentId === selectedServiceList?._id &&
      (activeOffering.mode === "add" ||
        activeOffering.mode === "details" ||
        selectedOfferings[activeOffering.index]?._id ===
          activeOffering.offeringId)
    ) {
      return activeOffering;
    }
    if (!selectedServiceList || selectedOfferings.length === 0) return null;
    return {
      parentId: selectedServiceList._id,
      offeringId: selectedOfferings[0]._id,
      index: 0,
      mode: "edit",
    };
  }, [activeOffering, selectedOfferings, selectedServiceList]);

  const reportServiceFormChanges = useCallback((changeState) => {
    serviceFormChanges.current = changeState;
    onUnsavedChangesChange?.(changeState);
  }, [onUnsavedChangesChange]);

  async function confirmOfferingNavigation() {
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

  async function selectOffering(serviceList, offering, index) {
    if (!(await confirmOfferingNavigation())) return;
    const latestList =
      useDataStore
        .getState()
        .services.find((item) => item._id === serviceList._id) || serviceList;
    const latestOfferings = getOfferings(latestList);
    const latestIndex = offering._id
      ? latestOfferings.findIndex((item) => item._id === offering._id)
      : -1;
    const offeringIndex = latestIndex >= 0 ? latestIndex : index;
    setSelectedServiceList(latestList);
    setActiveOffering({
      parentId: latestList._id,
      offeringId: latestOfferings[offeringIndex]?._id || offering._id,
      index: offeringIndex,
      mode: "edit",
    });
  }

  async function startAddingOffering(serviceList) {
    if (!(await confirmOfferingNavigation())) return;
    const latestList =
      useDataStore
        .getState()
        .services.find((item) => item._id === serviceList._id) || serviceList;
    setSelectedServiceList(latestList);
    setActiveOffering({
      parentId: latestList._id,
      index: getOfferings(latestList).length,
      mode: "add",
      draftKey: `new-${++newOfferingCounter.current}`,
    });
  }

  async function editServiceListDetails(serviceList) {
    if (!(await confirmOfferingNavigation())) return;
    const latestList =
      useDataStore
        .getState()
        .services.find((item) => item._id === serviceList._id) || serviceList;
    setSelectedServiceList(latestList);
    setActiveOffering({
      parentId: latestList._id,
      mode: "details",
    });
  }

  const handleSaveServiceList = useCallback(async (details, files) => {
    if (!selectedServiceList) {
      throw new Error("Select a service list before editing its details");
    }

    const updated = await updateService(
      selectedServiceList._id,
      { ...selectedServiceList, ...details },
      files,
    );
    setSelectedServiceList(updated);
    setActiveOffering({
      parentId: updated._id,
      mode: "details",
    });
    toast.success("Service list details updated");
    return updated;
  }, [selectedServiceList, setSelectedServiceList, updateService]);

  const handleSaveOffering = useCallback(async (offering, files) => {
    if (!selectedServiceList || !activeOfferingForList) {
      throw new Error("Select a service list before saving an offering");
    }

    const currentOfferings = getOfferings(selectedServiceList);
    const index =
      activeOfferingForList.mode === "add"
        ? currentOfferings.length
        : activeOfferingForList.index;
    const nextOfferings =
      activeOfferingForList.mode === "add"
        ? [...currentOfferings, offering]
        : currentOfferings.map((item, itemIndex) =>
            itemIndex === index ? offering : item,
          );
    const updated = await updateService(
      selectedServiceList._id,
      { services: nextOfferings },
      files,
    );
    const savedOffering = updated.services[index];
    setSelectedServiceList(updated);
    setActiveOffering({
      parentId: updated._id,
      offeringId: savedOffering?._id,
      index,
      mode: "edit",
    });
    toast.success(
      activeOfferingForList.mode === "add" ? "Service added" : "Service updated",
    );
    return updated;
  }, [
    activeOfferingForList,
    selectedServiceList,
    setSelectedServiceList,
    updateService,
  ]);

  async function handleDeleteOffering() {
    if (!selectedServiceList || !activeOfferingForList) return;
    const offering = getOfferings(selectedServiceList)[activeOfferingForList.index];
    if (!offering) return;
    const unsavedWarning = serviceFormChanges.current.dirty
      ? " Unsaved edits to this service will be discarded."
      : "";
    if (!window.confirm(`Remove "${offering.headline}" from this service list?${unsavedWarning}`)) {
      return;
    }

    try {
      const nextOfferings = getOfferings(selectedServiceList).filter(
        (_, index) => index !== activeOfferingForList.index,
      );
      const updated = await updateService(
        selectedServiceList._id,
        { services: nextOfferings },
      );
      const nextIndex = Math.min(
        activeOfferingForList.index,
        nextOfferings.length - 1,
      );
      const nextOffering = nextIndex >= 0 ? updated.services[nextIndex] : null;
      setSelectedServiceList(updated);
      setActiveOffering(
        nextOffering
          ? {
              parentId: updated._id,
              offeringId: nextOffering._id,
              index: nextIndex,
              mode: "edit",
            }
          : null,
      );
      reportServiceFormChanges({ dirty: false });
      toast.success("Service removed");
    } catch (error) {
      toast.error(error.message || "Failed to remove service");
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

  const selectedOffering =
    activeOfferingForList?.mode === "edit"
      ? selectedOfferings[activeOfferingForList.index]
      : null;
  const offeringCount = services.reduce(
    (count, serviceList) => count + getOfferings(serviceList).length,
    0,
  );

  return (
    <div className={styles.editor}>
      <header className={styles.header}>
        <p>ADMINISTRATION</p>
        <h1>Manage bookable services</h1>
        <span>Add and update offerings inside an existing service list.</span>
      </header>

      <div className={styles.workspace}>
        <section className={styles.service_list_panel}>
          <div className={styles.panel_heading}>
            <h2>Services</h2>
            <span>{offeringCount}</span>
          </div>
          {servicesLoading && services.length === 0 ? (
            <p className={styles.muted}>Loading services...</p>
          ) : services.length === 0 ? (
            <p className={styles.muted}>
              No service list exists yet. Add the initial list before managing
              its offerings.
            </p>
          ) : (
            <div className={styles.service_groups}>
              {services.map((serviceList) => {
                const offerings = getOfferings(serviceList);
                return (
                  <section className={styles.service_group} key={serviceList._id}>
                    <div className={styles.service_group_heading}>
                      <h3>{serviceList.title || "Services"}</h3>
                      <div className={styles.service_group_actions}>
                        <button
                          type="button"
                          className={`${styles.add_offering_button} ${styles.edit_list_button}`}
                          disabled={servicesLoading}
                          onClick={() => editServiceListDetails(serviceList)}
                        >
                          Edit details
                        </button>
                        <button
                          type="button"
                          className={styles.add_offering_button}
                          disabled={servicesLoading}
                          onClick={() => startAddingOffering(serviceList)}
                        >
                          Add service
                        </button>
                      </div>
                    </div>
                    {offerings.length === 0 ? (
                      <p className={styles.muted}>No services in this list.</p>
                    ) : (
                      <div className={styles.service_list}>
                        {offerings.map((offering, index) => {
                          const isSelected =
                            activeOfferingForList?.parentId === serviceList._id &&
                            activeOfferingForList?.mode === "edit" &&
                            activeOfferingForList?.index === index;
                          return (
                            <article
                              className={`${styles.service_card} ${
                                isSelected ? styles.service_card_selected : ""
                              }`}
                              key={offering._id || `${offering.headline}-${index}`}
                            >
                              <button
                                type="button"
                                className={styles.service_card_select}
                                aria-pressed={isSelected}
                                onClick={() =>
                                  selectOffering(serviceList, offering, index)
                                }
                              >
                                {offering.mainImage?.url ? (
                                  <img src={offering.mainImage.url} alt="" />
                                ) : (
                                  <div className={styles.image_placeholder}>
                                    No image
                                  </div>
                                )}
                                <span className={styles.service_card_content}>
                                  <strong>{offering.headline}</strong>
                                  <span>
                                    {offering.price} € · {offering.time} min
                                  </span>
                                </span>
                              </button>
                            </article>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </section>

        <section className={styles.editor_panel}>
          {selectedServiceList && activeOfferingForList ? (
            activeOfferingForList.mode === "details" ? (
              <ServiceListForm
                key={`${activeOfferingForList.parentId}-details`}
                initialServiceList={selectedServiceList}
                onSubmit={handleSaveServiceList}
                saving={servicesLoading}
                onUnsavedChangesChange={reportServiceFormChanges}
              />
            ) : (
              <ServiceForm
                key={`${activeOfferingForList.parentId}-${activeOfferingForList.mode}-${activeOfferingForList.offeringId || activeOfferingForList.draftKey}`}
                initialOffering={selectedOffering || {}}
                offeringIndex={activeOfferingForList.index}
                isNew={activeOfferingForList.mode === "add"}
                onSubmit={handleSaveOffering}
                onDelete={
                  activeOfferingForList.mode === "edit"
                    ? handleDeleteOffering
                    : undefined
                }
                saving={servicesLoading}
                onUnsavedChangesChange={reportServiceFormChanges}
              />
            )
          ) : (
            <p className={styles.empty_selection}>
              {servicesLoading
                ? "Loading services..."
                : "Select a service or add one to an existing list."}
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
