import AnimatedLoadingSkeleton from "@/components/ui/animated-loading-skeleton";

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-cream pt-24 pb-12 px-4 sm:px-6 lg:px-8 flex items-start justify-center">
      <AnimatedLoadingSkeleton />
    </div>
  );
}
