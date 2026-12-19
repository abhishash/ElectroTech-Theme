import { CircuitBoard } from "lucide-react";

export function SiteLoader() {
  return (
    <div
      className="flex min-h-[60vh] w-full items-center justify-center px-4 py-12"
      role="status"
      aria-live="polite"
      aria-label="Loading ElectroXtech"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-600 shadow-sm shadow-primary-900/5">
          <span className="absolute inset-0 rounded-2xl border border-primary-500/20" />
          <span className="absolute -inset-1 animate-spin rounded-[1.15rem] border-2 border-transparent border-t-primary-500/80 motion-reduce:animate-none" />
          <CircuitBoard aria-hidden="true" className="h-7 w-7" strokeWidth={1.7} />
        </div>
        <p className="text-lg font-extrabold tracking-tight text-primary-900">Electro<span className="text-primary-500">X</span>tech</p>
        <p className="mt-1 text-sm text-slate-500">Powering up your experience</p>
        <div className="mt-5 flex items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((dot) => (
            <span
              key={dot}
              className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-500 motion-reduce:animate-none"
              style={{ animationDelay: `${dot * 160}ms` }}
            />
          ))}
        </div>
        <span className="sr-only">Loading ElectroXtech…</span>
      </div>
    </div>
  );
}
