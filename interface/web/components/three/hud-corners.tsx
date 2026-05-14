export function HudCorners() {
  const corner = "absolute w-8 h-8 border-[var(--color-hud-cyan)]/60";
  return (
    <div className="pointer-events-none absolute inset-6">
      <div className={`${corner} top-0 left-0 border-t border-l`} />
      <div className={`${corner} top-0 right-0 border-t border-r`} />
      <div className={`${corner} bottom-0 left-0 border-b border-l`} />
      <div className={`${corner} bottom-0 right-0 border-b border-r`} />
    </div>
  );
}
