import AnimatedLoadingSkeleton from "@/components/ui/animated-loading-skeleton";

export default function PublicLoading() {
  return (
    <div className="py-12 px-4 sm:px-6 lg:px-8">
      <AnimatedLoadingSkeleton variant="editorial" />
    </div>
  );
}
