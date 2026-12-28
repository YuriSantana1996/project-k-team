// Miniaturas dos três prints anexados ao card de exemplo.
const frame = { viewBox: "0 0 120 90", "aria-hidden": true, preserveAspectRatio: "xMidYMin slice" };
const DARK = "var(--text)";
const SOFT = "var(--border-strong)";
const LINE = "var(--border)";

export function CheckoutThumb() {
  return (
    <svg {...frame}>
      <rect width="120" height="90" fill="var(--bg)" />
      <rect x="10" y="10" width="62" height="70" rx="4" fill="var(--surface)" />
      <rect x="16" y="17" width="30" height="4" rx="1" fill={DARK} />
      {[28, 40, 52].map((y) => (
        <rect key={y} x="16" y={y} width="50" height="8" rx="2" fill="none" stroke={SOFT} />
      ))}
      <rect x="16" y="66" width="50" height="8" rx="2" fill="var(--primary)" />
      <rect x="78" y="10" width="34" height="34" rx="4" fill="var(--surface)" />
      <rect x="83" y="17" width="20" height="3" rx="1" fill={SOFT} />
      <rect x="83" y="24" width="24" height="3" rx="1" fill={LINE} />
      <rect x="83" y="33" width="14" height="4" rx="1" fill={DARK} />
    </svg>
  );
}

const QR = ["1110111", "1010101", "1110011", "0011010", "1101101", "1010110", "1110011"];

export function PixThumb() {
  return (
    <svg {...frame}>
      <rect width="120" height="90" fill="var(--surface)" />
      <rect x="10" y="14" width="36" height="4" rx="1" fill={DARK} />
      <rect x="10" y="23" width="44" height="3" rx="1" fill={SOFT} />
      <rect x="10" y="30" width="36" height="3" rx="1" fill={SOFT} />
      <rect x="10" y="62" width="40" height="10" rx="2" fill="none" stroke={SOFT} />
      {QR.flatMap((row, y) =>
        [...row].map(
          (dot, x) =>
            dot === "1" && (
              <rect key={`${x}-${y}`} x={64 + x * 6} y={22 + y * 6} width="6" height="6" fill={DARK} />
            ),
        ),
      )}
    </svg>
  );
}

export function TableThumb() {
  return (
    <svg {...frame}>
      <rect width="120" height="90" fill="var(--surface)" />
      <rect width="120" height="14" fill="var(--surface-subtle)" />
      {[7, 21, 34, 47, 60, 73, 86].map((y, row) => (
        <g key={y} fill={row === 0 ? DARK : SOFT}>
          <rect x="8" y={y - 1.5} width="8" height="3" rx="1" />
          <rect x="28" y={y - 1.5} width={row % 2 ? 30 : 24} height="3" rx="1" />
          <rect x="68" y={y - 1.5} width="18" height="3" rx="1" />
          <rect x="96" y={y - 1.5} width="14" height="3" rx="1" />
        </g>
      ))}
    </svg>
  );
}
