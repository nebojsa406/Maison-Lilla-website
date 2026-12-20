import ServiceForm from "./ServiceForm.jsx";

export default function AddService({
  onCreate,
  saving,
  onCancel,
  onUnsavedChangesChange,
}) {
  return (
    <ServiceForm
      submitLabel="Create service"
      saving={saving}
      onSubmit={onCreate}
      onCancel={onCancel}
      onUnsavedChangesChange={onUnsavedChangesChange}
    />
  );
}
