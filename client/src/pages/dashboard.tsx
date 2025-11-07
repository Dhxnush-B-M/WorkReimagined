import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Sparkles, TrendingUp, Clock, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { TaskCard } from "@/components/task-card";
import { MeetingCard } from "@/components/meeting-card";
import { Badge } from "@/components/ui/badge";
import { AICopilotPanel } from "@/components/ai-copilot-panel";
import { CreateTaskDialog } from "@/components/create-task-dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Task, Meeting } from "@shared/schema";
import heroImage from "@assets/generated_images/Modern_workspace_hero_background_a7ce653a.png";

const stats = [
  { label: "Tasks Completed", value: "12", icon: CheckCircle, trend: "+3 today" },
  { label: "Time Saved", value: "2.5h", icon: Clock, trend: "This week" },
  { label: "Productivity", value: "+42%", icon: TrendingUp, trend: "vs last week" },
];

export default function Dashboard() {
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [createTaskOpen, setCreateTaskOpen] = useState(false);

  const { data: tasks = [], isLoading: tasksLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
    enabled: !!user,
  });

  const { data: meetings = [], isLoading: meetingsLoading } = useQuery<Meeting[]>({
    queryKey: ["/api/meetings"],
    enabled: !!user,
  });

  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, completed }: { id: string; completed: boolean }) => {
      await apiRequest("PATCH", `/api/tasks/${id}`, { completed });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update task",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [user, authLoading, toast]);

  const handleToggleTask = (id: string) => {
    const task = tasks.find((t) => t.id === id);
    if (task) {
      updateTaskMutation.mutate({ id, completed: !task.completed });
    }
  };

  if (authLoading || tasksLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  const incompleteTasks = tasks.filter((t) => !t.completed).slice(0, 5);
  const userName = user?.firstName || "there";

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
            Good morning, {userName}! 👋
          </h1>
          <p className="text-white/90">
            You have {incompleteTasks.length} tasks for today. Let's make it productive.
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
            {incompleteTasks.some((t) => t.aiSuggested) && (
              <Badge variant="secondary" className="gap-1">
                <Sparkles className="w-3 h-3" />
                AI Prioritized
              </Badge>
            )}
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
            <Button onClick={() => setCreateTaskOpen(true)} data-testid="button-create-task">
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          </div>
        </div>

        {incompleteTasks.length > 0 ? (
          <div className="grid gap-3">
            {incompleteTasks.map((task) => (
              <TaskCard
                key={task.id}
                id={task.id}
                title={task.title}
                priority={task.priority}
                completed={task.completed}
                assignee={task.assignee ? { name: task.assignee } : undefined}
                dueDate={task.dueDate || undefined}
                aiSuggested={task.aiSuggested}
                aiReasoning={task.aiReasoning || undefined}
                onToggleComplete={handleToggleTask}
              />
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center">
            <CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
            <p className="text-muted-foreground">
              No tasks for today. Create a new task or let AI help you plan.
            </p>
          </Card>
        )}

        {!meetingsLoading && meetings.length > 0 && (
          <>
            <div className="flex items-center justify-between mt-8">
              <h2 className="text-xl font-semibold">Recent Meetings</h2>
              <Button variant="ghost" size="sm" data-testid="button-view-all-meetings">
                View All
              </Button>
            </div>

            <div className="grid gap-3">
              {meetings.slice(0, 2).map((meeting) => (
                <MeetingCard
                  key={meeting.id}
                  id={meeting.id}
                  title={meeting.title}
                  date={meeting.date}
                  time={meeting.time}
                  attendees={(meeting.attendees || []).map((name) => ({ name }))}
                  actionItemsCount={parseInt(meeting.actionItemsCount || "0")}
                  onViewSummary={(id) => console.log("View meeting summary:", id)}
                />
              ))}
            </div>
          </>
        )}
      </div>

      <AICopilotPanel
        isOpen={copilotOpen}
        onClose={() => setCopilotOpen(false)}
      />
      <CreateTaskDialog
        open={createTaskOpen}
        onOpenChange={setCreateTaskOpen}
      />
    </div>
  );
}
