export default function Spinner({ loading = false, label = "Loading" }) {
  return loading ? (
    <span className="loading-status" role="status">
      <span className="spinner" aria-hidden="true" />
      {label}
    </span>
  ) : null;
}
