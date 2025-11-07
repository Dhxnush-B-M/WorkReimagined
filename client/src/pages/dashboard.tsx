import { useState } from "react";
import { Plus, Sparkles, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TaskCard } from "@/components/task-card";
import { MeetingCard } from "@/components/meeting-card";
import { Badge } from "@/components/ui/badge";
import { AICopilotPanel } from "@/components/ai-copilot-panel";
import heroImage from "@assets/generated_images/Modern_workspace_hero_background_a7ce653a.png";

//todo: remove mock functionality
const mockTasks = [
  {
    id: "1",
    title: "Review Q4 budget proposal and prepare feedback",
    priority: "urgent" as const,
    completed: false,
    assignee: { name: "You" },
    dueDate: "Today",
    aiSuggested: true,
    aiReasoning: "Deadline approaching, high business impact",
  },
  {
    id: "2",
    title: "Update sprint documentation",
    priority: "medium" as const,
    completed: false,
    assignee: { name: "Sarah J" },
    dueDate: "Tomorrow",
    aiSuggested: true,
    aiReasoning: "Blocking 3 team members",
  },
  {
    id: "3",
    title: "Code review for authentication PR",
    priority: "high" as const,
    completed: false,
    assignee: { name: "Mike C" },
    dueDate: "Today",
  },
];

const mockMeetings = [
  {
    id: "1",
    title: "Sprint Planning - Q1 2026",
    date: "Today",
    time: "2:00 PM",
    attendees: [
      { name: "Alex M" },
      { name: "Jamie L" },
      { name: "Pat R" },
      { name: "Sam T" },
    ],
    actionItemsCount: 5,
  },
  {
    id: "2",
    title: "Product Roadmap Review",
    date: "Yesterday",
    time: "10:00 AM",
    attendees: [
      { name: "Jordan K" },
      { name: "Casey B" },
    ],
    actionItemsCount: 3,
  },
];

const stats = [
  { label: "Tasks Completed", value: "12", icon: CheckCircle, trend: "+3 today" },
  { label: "Time Saved", value: "2.5h", icon: Clock, trend: "This week" },
  { label: "Productivity", value: "+42%", icon: TrendingUp, trend: "vs last week" },
];

export default function Dashboard() {
  const [tasks, setTasks] = useState(mockTasks);
  const [copilotOpen, setCopilotOpen] = useState(false);

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
    console.log("Task toggled:", id);
  };

  return (
    <div className="min-h-screen">
      <div
        className="relative h-48 bg-cover bg-center"
        style={{
          backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(${heroImage})`,
        }}
      >
        <div className="absolute inset-0 flex flex-col justify-center px-8">
          <h1 className="text-3xl font-semibold text-white mb-2">
            Good morning! 👋
          </h1>
          <p className="text-white/90">
            You have 8 tasks for today. Let's make it productive.
          </p>
        </div>
      </div>

      <div className="px-8 py-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {stats.map((stat) => (
            <Card key={stat.label} className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    {stat.label}
                  </p>
                  <p className="text-2xl font-semibold">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {stat.trend}
                  </p>
                </div>
                <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                  <stat.icon className="w-5 h-5 text-primary" />
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-xl font-semibold">Today's Tasks</h2>
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="w-3 h-3" />
              AI Prioritized
            </Badge>
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              onClick={() => setCopilotOpen(true)}
              data-testid="button-open-copilot"
            >
              <Sparkles className="w-4 h-4 mr-2" />
              Ask AI
            </Button>
            <Button data-testid="button-create-task">
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          </div>
        </div>

        <div className="grid gap-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              {...task}
              onToggleComplete={handleToggleTask}
            />
          ))}
        </div>

        <div className="flex items-center justify-between mt-8">
          <h2 className="text-xl font-semibold">Recent Meetings</h2>
          <Button variant="ghost" size="sm" data-testid="button-view-all-meetings">
            View All
          </Button>
        </div>

        <div className="grid gap-3">
          {mockMeetings.map((meeting) => (
            <MeetingCard
              key={meeting.id}
              {...meeting}
              onViewSummary={(id) => console.log("View meeting summary:", id)}
            />
          ))}
        </div>
      </div>

      <AICopilotPanel
        isOpen={copilotOpen}
        onClose={() => setCopilotOpen(false)}
      />
    </div>
  );
}
