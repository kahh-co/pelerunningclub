export default function DashboardLoading() {
  return (
    <div role="status" aria-live="polite" className="space-y-6">
      <div className="space-y-3">
        <div className="h-4 w-36 animate-pulse rounded-full bg-ink/10" />
        <div className="h-12 w-64 max-w-full animate-pulse rounded-2xl bg-ink/10" />
        <div className="h-4 w-full max-w-xl animate-pulse rounded-full bg-ink/10" />
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div
            key={item}
            className="admin-card h-40 animate-pulse bg-ink/[0.04]"
          />
        ))}
      </div>
      <span className="sr-only">Memuat panel moderator...</span>
    </div>
  );
}
