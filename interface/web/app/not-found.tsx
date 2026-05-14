import Link from "next/link";

export default function NotFound() {
  return (
    <div className="h-full grid place-items-center px-6 py-20">
      <div className="text-center">
        <div className="text-6xl font-semibold text-[var(--text-faint)]">404</div>
        <h1 className="mt-3 text-2xl font-semibold text-[var(--text)]">
          Page not found
        </h1>
        <p className="mt-1 text-sm text-[var(--text-dim)]">
          That route doesn&apos;t exist in Velora.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center px-4 py-2 rounded-lg bg-[var(--primary)] text-[var(--primary-fg)] text-sm font-medium hover:opacity-90"
        >
          Go home
        </Link>
      </div>
    </div>
  );
}
