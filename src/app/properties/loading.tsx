import PropertySkeleton from "@/components/properties/PropertySkeleton";

export default function PropertiesLoading() {
  return (
    <div className="properties-page min-h-screen pt-8 pb-24">
      <div className="site-width space-y-6">
        <div className="h-14 w-full max-w-2xl rounded-2xl bg-slate-200/70 dark:bg-slate-800/70 animate-pulse" />
        <PropertySkeleton />
      </div>
    </div>
  );
}
