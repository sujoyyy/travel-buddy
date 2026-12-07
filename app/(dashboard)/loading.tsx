import AnimatedLoadingSkeleton from "@/components/ui/animated-loading-skeleton";

export default function DashboardLoading() {
  return (
    <div className="py-2">
      <AnimatedLoadingSkeleton variant="explore" />
    </div>
  );
}
