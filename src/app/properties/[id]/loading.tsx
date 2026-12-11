export default function PropertyDetailsLoading() {
  return (
    <div className="min-h-screen py-8 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-8 space-y-6 animate-pulse">
        <div className="h-4 w-44 rounded-lg bg-slate-200/80 dark:bg-slate-800/80" />
        <div className="space-y-3">
          <div className="h-9 w-2/3 max-w-xl rounded-xl bg-slate-200/80 dark:bg-slate-800/80" />
          <div className="h-5 w-1/3 max-w-sm rounded-lg bg-slate-200/70 dark:bg-slate-800/70" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 h-[310px] md:h-[435px]">
          <div className="md:col-span-2 rounded-3xl bg-slate-200/80 dark:bg-slate-800/80" />
          <div className="hidden md:grid grid-cols-2 grid-rows-2 gap-3">
            <div className="rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
            <div className="rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
            <div className="rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
            <div className="rounded-2xl bg-slate-200/80 dark:bg-slate-800/80" />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_350px] gap-7 pt-2">
          <div className="space-y-5">
            <div className="grid grid-cols-3 gap-3">
              <div className="h-24 rounded-2xl bg-slate-200/75 dark:bg-slate-800/75" />
              <div className="h-24 rounded-2xl bg-slate-200/75 dark:bg-slate-800/75" />
              <div className="h-24 rounded-2xl bg-slate-200/75 dark:bg-slate-800/75" />
            </div>
            <div className="h-52 rounded-3xl bg-slate-200/70 dark:bg-slate-800/70" />
          </div>
          <div className="h-96 rounded-3xl bg-slate-200/80 dark:bg-slate-800/80" />
        </div>
      </div>
    </div>
  );
}
