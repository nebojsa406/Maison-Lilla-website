import ServiceForm from "./ServiceForm.jsx";

export default function EditService({ service, onUpdate, saving }) {
  return (
    <ServiceForm
      initialService={service}
      submitLabel="Save changes"
      saving={saving}
      onSubmit={onUpdate}
    />
  );
}
