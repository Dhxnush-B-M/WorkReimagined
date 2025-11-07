import { useState } from "react";
import { Plus, Filter, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskCard } from "@/components/task-card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

//todo: remove mock functionality
const mockAllTasks = [
  {
    id: "1",
    title: "Review Q4 budget proposal",
    priority: "urgent" as const,
    completed: false,
    assignee: { name: "You" },
    dueDate: "Today",
    aiSuggested: true,
    aiReasoning: "High priority based on upcoming board meeting",
  },
  {
    id: "2",
    title: "Update project documentation",
    priority: "medium" as const,
    completed: false,
    assignee: { name: "Sarah J" },
    dueDate: "Tomorrow",
  },
  {
    id: "3",
    title: "Code review for authentication PR",
    priority: "high" as const,
    completed: false,
    assignee: { name: "Mike C" },
    dueDate: "Today",
  },
  {
    id: "4",
    title: "Weekly team sync preparation",
    priority: "low" as const,
    completed: false,
    assignee: { name: "You" },
    dueDate: "Friday",
    aiSuggested: true,
    aiReasoning: "Recurring task auto-scheduled",
  },
  {
    id: "5",
    title: "Client presentation slides",
    priority: "high" as const,
    completed: false,
    assignee: { name: "Alex M" },
    dueDate: "Next Week",
  },
];

export default function Tasks() {
  const [tasks, setTasks] = useState(mockAllTasks);
  const [activeTab, setActiveTab] = useState("all");

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((task) =>
        task.id === id ? { ...task, completed: !task.completed } : task
      )
    );
    console.log("Task toggled:", id);
  };

  const activeTasks = tasks.filter((t) => !t.completed);
  const completedTasks = tasks.filter((t) => t.completed);
  const aiSuggestedTasks = tasks.filter((t) => t.aiSuggested && !t.completed);

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Tasks</h1>
          <p className="text-muted-foreground">
            Manage and organize your work with AI assistance
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" data-testid="button-filter">
            <Filter className="w-4 h-4 mr-2" />
            Filter
          </Button>
          <Button data-testid="button-create-task">
            <Plus className="w-4 h-4 mr-2" />
            New Task
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all-tasks">
            All Tasks
            <Badge variant="secondary" className="ml-2">
              {tasks.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="active" data-testid="tab-active-tasks">
            Active
            <Badge variant="secondary" className="ml-2">
              {activeTasks.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="ai-suggested" data-testid="tab-ai-tasks">
            <Sparkles className="w-3 h-3 mr-1" />
            AI Suggested
            <Badge variant="secondary" className="ml-2">
              {aiSuggestedTasks.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed-tasks">
            Completed
            <Badge variant="secondary" className="ml-2">
              {completedTasks.length}
            </Badge>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-3 mt-6">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              {...task}
              onToggleComplete={handleToggleTask}
            />
          ))}
        </TabsContent>

        <TabsContent value="active" className="space-y-3 mt-6">
          {activeTasks.map((task) => (
            <TaskCard
              key={task.id}
              {...task}
              onToggleComplete={handleToggleTask}
            />
          ))}
        </TabsContent>

        <TabsContent value="ai-suggested" className="space-y-3 mt-6">
          {aiSuggestedTasks.map((task) => (
            <TaskCard
              key={task.id}
              {...task}
              onToggleComplete={handleToggleTask}
            />
          ))}
        </TabsContent>

        <TabsContent value="completed" className="space-y-3 mt-6">
          {completedTasks.length > 0 ? (
            completedTasks.map((task) => (
              <TaskCard
                key={task.id}
                {...task}
                onToggleComplete={handleToggleTask}
              />
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No completed tasks yet
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
