import { MeetingCard } from "../meeting-card";

export default function MeetingCardExample() {
  return (
    <div className="p-6 max-w-md">
      <MeetingCard
        id="1"
        title="Sprint Planning Session"
        date="Nov 7, 2025"
        time="2:00 PM"
        attendees={[
          { name: "Alex Morgan" },
          { name: "Jamie Lee" },
          { name: "Pat Rivera" },
          { name: "Sam Taylor" },
        ]}
        actionItemsCount={5}
        onViewSummary={(id) => console.log("View summary:", id)}
      />
    </div>
  );
}
