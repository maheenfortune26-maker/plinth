import { Star, Loader2, PackageOpen } from "lucide-react";
import { STATUS_STYLE } from "../app/format";

export const Spinner = ({ className = "" }) => <Loader2 className={`animate-spin text-moss ${className}`} size={20} aria-label="Loading" />;

export const PageLoader = () => (
  <div className="flex min-h-[40vh] items-center justify-center"><Spinner className="h-7 w-7" /></div>
);

export const Empty = ({ title, hint, action }) => (
  <div className="flex flex-col items-center rounded-lg border border-dashed border-stone-300 px-6 py-14 text-center">
    <PackageOpen className="mb-3 text-stone-500" size={28} />
    <p className="font-display text-lg font-semibold">{title}</p>
    {hint && <p className="mt-1 max-w-sm text-sm text-stone-500">{hint}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Stars = ({ value = 0, count, size = 14 }) => (
  <span className="inline-flex items-center gap-1.5 text-sm text-stone-700">
    <span className="flex">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= Math.round(value) ? "fill-amber-400 text-amber-400" : "text-stone-300"} />
      ))}
    </span>
    {count !== undefined && <span className="text-stone-500">({count})</span>}
  </span>
);

export const StatusBadge = ({ status }) => <span className={`badge ${STATUS_STYLE[status] || "bg-stone-100 text-stone-700"}`}>{status}</span>;

export const Field = ({ label, children, hint }) => (
  <label className="block">
    <span className="label">{label}</span>
    {children}
    {hint && <span className="mt-1 block text-xs text-stone-500">{hint}</span>}
  </label>
);

export const Avatar = ({ src, name = "?", size = 36 }) =>
  src ? (
    <img src={src} alt="" style={{ width: size, height: size }} className="rounded-full object-cover" />
  ) : (
    <span style={{ width: size, height: size }} className="inline-flex items-center justify-center rounded-full bg-moss-tint text-sm font-semibold text-moss">
      {name.charAt(0).toUpperCase()}
    </span>
  );

export const Modal = ({ open, onClose, title, children }) =>
  !open ? null : (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onClick={onClose} role="dialog" aria-modal="true" aria-label={title}>
      <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-lg bg-white p-6 sm:rounded-lg" onClick={(e) => e.stopPropagation()}>
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{title}</h2>
          <button onClick={onClose} className="btn-ghost -mr-2 px-2 py-1" aria-label="Close">✕</button>
        </div>
        {children}
      </div>
    </div>
  );
