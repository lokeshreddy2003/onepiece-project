import Header from "@/components/layout/Header";
import IslandTimeline from "@/components/journey/IslandTimeline";

export default function JourneyPage() {
  return (
    <div className="flex-1 flex flex-col min-h-full bg-transparent relative page-enter">
      <Header />
      <div className="px-6 md:px-8 pb-16 flex-1 relative z-10">
        <div className="max-w-6xl mx-auto">
          <IslandTimeline />
        </div>
      </div>
    </div>
  );
}
