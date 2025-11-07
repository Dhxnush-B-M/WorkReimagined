import { Calendar, Users, CheckSquare } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface MeetingCardProps {
  id: string;
  title: string;
  date: string;
  time: string;
  attendees: Array<{ name: string; avatar?: string }>;
  actionItemsCount: number;
  onViewSummary?: (id: string) => void;
}

export function MeetingCard({
  id,
  title,
  date,
  time,
  attendees,
  actionItemsCount,
  onViewSummary,
}: MeetingCardProps) {
  return (
    <Card className="p-4 hover-elevate" data-testid={`card-meeting-${id}`}>
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h3 className="font-medium text-sm mb-1">{title}</h3>
          <div className="flex items-center gap-3 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {date}
            </div>
            <span>{time}</span>
          </div>
        </div>
        {actionItemsCount > 0 && (
          <Badge variant="secondary" className="gap-1">
            <CheckSquare className="w-3 h-3" />
            {actionItemsCount}
          </Badge>
        )}
      </div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="w-4 h-4 text-muted-foreground" />
          <div className="flex -space-x-2">
            {attendees.slice(0, 3).map((attendee, idx) => (
              <Avatar key={idx} className="w-6 h-6 border-2 border-card">
                <AvatarImage src={attendee.avatar} />
                <AvatarFallback className="text-xs">
                  {attendee.name.charAt(0)}
                </AvatarFallback>
              </Avatar>
            ))}
            {attendees.length > 3 && (
              <div className="w-6 h-6 rounded-full bg-muted border-2 border-card flex items-center justify-center">
                <span className="text-xs text-muted-foreground">
                  +{attendees.length - 3}
                </span>
              </div>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onViewSummary?.(id)}
          data-testid={`button-view-summary-${id}`}
        >
          View Summary
        </Button>
      </div>
    </Card>
  );
}
