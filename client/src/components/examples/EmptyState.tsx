import { EmptyState } from "../empty-state";
import { Inbox } from "lucide-react";
import emptyStateImage from "@assets/generated_images/Workflow_automation_empty_state_213794c7.png";

export default function EmptyStateExample() {
  return (
    <div className="p-6 space-y-8">
      <EmptyState
        icon={Inbox}
        title="No tasks yet"
        description="Create your first task or let AI suggest some based on your calendar"
        actionLabel="Create Task"
        onAction={() => console.log("Create task clicked")}
      />
      <EmptyState
        icon={Inbox}
        title="Workflow automation ready"
        description="AI will help streamline your repetitive tasks and workflows"
        image={emptyStateImage}
      />
    </div>
  );
}
