export default function StatusBadge({ status }: { status: string }) {
  const cls =
    status === "healthy" ? "badge-healthy" :
    status === "degraded" ? "badge-degraded" : "badge-down";

  return (
    <span className={`badge ${cls}`}>
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: "50%",
          background: "currentColor",
          display: "inline-block",
        }}
      />
      {status}
    </span>
  );
}
