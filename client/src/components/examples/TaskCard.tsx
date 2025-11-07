import { TaskCard } from "../task-card";

export default function TaskCardExample() {
  return (
    <div className="p-6 space-y-4 max-w-md">
      <TaskCard
        id="1"
        title="Review Q4 budget proposal"
        priority="urgent"
        assignee={{ name: "Sarah Johnson", avatar: "" }}
        dueDate="Today"
        aiSuggested={true}
        aiReasoning="High priority based on upcoming board meeting"
        onToggleComplete={(id) => console.log("Toggle task:", id)}
      />
      <TaskCard
        id="2"
        title="Update project documentation"
        priority="medium"
        completed={true}
        assignee={{ name: "Mike Chen" }}
        dueDate="Tomorrow"
        onToggleComplete={(id) => console.log("Toggle task:", id)}
      />
    </div>
  );
}
