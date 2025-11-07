import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Filter, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TaskCard } from "@/components/task-card";
import { CreateTaskDialog } from "@/components/create-task-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Task } from "@shared/schema";

export default function Tasks() {
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [activeTab, setActiveTab] = useState("all");
  const [createTaskOpen, setCreateTaskOpen] = useState(false);

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ["/api/tasks"],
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

  if (authLoading || isLoading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-primary border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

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
          <Button onClick={() => setCreateTaskOpen(true)} data-testid="button-create-task">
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
          {tasks.length > 0 ? (
            tasks.map((task) => (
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
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No tasks yet. Create your first task!
            </div>
          )}
        </TabsContent>

        <TabsContent value="active" className="space-y-3 mt-6">
          {activeTasks.length > 0 ? (
            activeTasks.map((task) => (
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
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No active tasks
            </div>
          )}
        </TabsContent>

        <TabsContent value="ai-suggested" className="space-y-3 mt-6">
          {aiSuggestedTasks.length > 0 ? (
            aiSuggestedTasks.map((task) => (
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
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No AI-suggested tasks yet
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-3 mt-6">
          {completedTasks.length > 0 ? (
            completedTasks.map((task) => (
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
            ))
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              No completed tasks yet
            </div>
          )}
        </TabsContent>
      </Tabs>

      <CreateTaskDialog
        open={createTaskOpen}
        onOpenChange={setCreateTaskOpen}
      />
    </div>
  );
}
