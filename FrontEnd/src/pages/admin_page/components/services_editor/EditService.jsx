import ServiceForm from "./ServiceForm.jsx";

export default function EditService({
  service,
  onUpdate,
  saving,
  onUnsavedChangesChange,
}) {
  return (
    <ServiceForm
      initialService={service}
      submitLabel="Save changes"
      saving={saving}
      onSubmit={onUpdate}
      onUnsavedChangesChange={onUnsavedChangesChange}
    />
  );
}
