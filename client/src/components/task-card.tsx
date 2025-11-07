import { CheckCircle2, Circle, Clock, Sparkles } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export type Priority = "urgent" | "high" | "medium" | "low";

interface TaskCardProps {
  id: string;
  title: string;
  priority: Priority;
  completed?: boolean;
  assignee?: {
    name: string;
    avatar?: string;
  };
  dueDate?: string;
  aiSuggested?: boolean;
  aiReasoning?: string;
  onToggleComplete?: (id: string) => void;
}

const priorityColors: Record<Priority, string> = {
  urgent: "bg-destructive text-destructive-foreground",
  high: "bg-orange-500 text-white",
  medium: "bg-yellow-500 text-white",
  low: "bg-blue-500 text-white",
};

export function TaskCard({
  id,
  title,
  priority,
  completed = false,
  assignee,
  dueDate,
  aiSuggested,
  aiReasoning,
  onToggleComplete,
}: TaskCardProps) {
  return (
    <Card
      className={cn(
        "p-4 hover-elevate cursor-pointer transition-all",
        completed && "opacity-60"
      )}
      data-testid={`card-task-${id}`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={() => onToggleComplete?.(id)}
          className="mt-0.5 hover-elevate rounded"
          data-testid={`button-toggle-task-${id}`}
        >
          {completed ? (
            <CheckCircle2 className="w-5 h-5 text-primary" />
          ) : (
            <Circle className="w-5 h-5 text-muted-foreground" />
          )}
        </button>
        <div className="flex-1 min-w-0">
          <h3
            className={cn(
              "font-medium text-sm mb-2",
              completed && "line-through text-muted-foreground"
            )}
          >
            {title}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <Badge className={cn("text-xs", priorityColors[priority])}>
              {priority}
            </Badge>
            {aiSuggested && (
              <Badge variant="outline" className="text-xs gap-1">
                <Sparkles className="w-3 h-3" />
                AI
              </Badge>
            )}
            {dueDate && (
              <div className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="w-3 h-3" />
                {dueDate}
              </div>
            )}
          </div>
          {aiReasoning && (
            <p className="text-xs text-muted-foreground mt-2 italic">
              {aiReasoning}
            </p>
          )}
        </div>
        {assignee && (
          <Avatar className="w-8 h-8">
            <AvatarImage src={assignee.avatar} />
            <AvatarFallback>{assignee.name.charAt(0)}</AvatarFallback>
          </Avatar>
        )}
      </div>
    </Card>
  );
}
