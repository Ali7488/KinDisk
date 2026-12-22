export default function Brand({ compact = false }) {
  return (
    <span className={`brand ${compact ? "brand-compact" : ""}`} aria-label="KinDisk">
      <span aria-hidden="true">
        {compact ? (
          "KD"
        ) : (
          <>
            K<span className="dotted-i">ı</span>nD<span className="dotted-i">ı</span>sk
          </>
        )}
      </span>
    </span>
  );
}
