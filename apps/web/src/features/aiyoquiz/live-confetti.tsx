/** Lightweight NenaLoka-colored confetti burst for celebrating leaderboards. */
export function AiyoConfetti() {
  const bits = Array.from({ length: 36 }, (_, index) => index);
  return (
    <div
      className="aiyo-confetti pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden
    >
      {bits.map((index) => (
        <span
          key={index}
          className={`aiyo-confetti-bit absolute top-0 ${
            index % 3 === 0
              ? "h-3 w-3 rounded-full"
              : index % 3 === 1
                ? "h-2.5 w-2.5 rotate-45 rounded-xs"
                : "h-2.5 w-2.5 rounded-sm"
          } ${
            index % 5 === 0
              ? "bg-[var(--as-pink)]"
              : index % 5 === 1
                ? "bg-[var(--as-gold)]"
                : index % 5 === 2
                  ? "bg-[var(--as-blue)]"
                  : index % 5 === 3
                    ? "bg-[var(--as-green)]"
                    : "bg-[var(--as-black)]"
          }`}
          style={{
            left: `${4 + ((index * 17) % 92)}%`,
            animationDelay: `${(index % 10) * 45}ms`,
            animationDuration: `${900 + (index % 5) * 120}ms`,
          }}
        />
      ))}
    </div>
  );
}
