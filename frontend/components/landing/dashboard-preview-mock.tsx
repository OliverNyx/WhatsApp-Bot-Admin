/** Static “screenshot” mock so the hero works without PNG assets. */
export function DashboardPreviewMock() {
  return (
    <div className="absolute inset-0 mt-14 flex bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 text-left">
      <aside className="hidden w-44 shrink-0 border-r border-white/10 bg-black/30 p-3 sm:block">
        <div className="mb-4 h-8 rounded-md bg-primary/30" />
        <div className="space-y-2">
          {["Overview", "Messages", "Analytics", "Knowledge"].map((label) => (
            <div
              key={label}
              className="rounded-md px-2 py-1.5 text-[10px] font-medium text-white/50"
            >
              {label}
            </div>
          ))}
        </div>
      </aside>
      <div className="min-w-0 flex-1 p-3 sm:p-5">
        <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
          {["Active", "Messages", "Users"].map((t) => (
            <div
              key={t}
              className="rounded-lg border border-white/10 bg-white/5 p-2 sm:p-3"
            >
              <div className="mb-1 text-[9px] uppercase tracking-wide text-white/40">
                {t}
              </div>
              <div className="h-5 w-12 rounded bg-primary/40 sm:h-6 sm:w-16" />
            </div>
          ))}
        </div>
        <div className="h-[42%] min-h-[100px] rounded-lg border border-white/10 bg-white/[0.04] p-3">
          <div className="mb-2 h-2 w-24 rounded bg-white/20" />
          <div className="flex h-[calc(100%-1rem)] items-end gap-1">
            {[40, 65, 45, 80, 55, 90, 70].map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-primary/50"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
