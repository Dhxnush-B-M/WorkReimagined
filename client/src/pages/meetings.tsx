import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, Calendar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { MeetingCard } from "@/components/meeting-card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Meeting } from "@shared/schema";

export default function Meetings() {
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [notes, setNotes] = useState("");
  const [attendees, setAttendees] = useState("");

  const { data: meetings = [], isLoading } = useQuery<Meeting[]>({
    queryKey: ["/api/meetings"],
    enabled: !!user,
  });

  const createMeetingMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/meetings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      toast({
        title: "Success",
        description: "Meeting created successfully",
      });
      setCreateOpen(false);
      resetForm();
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
        description: "Failed to create meeting",
        variant: "destructive",
      });
    },
  });

  const summarizeMeetingMutation = useMutation({
    mutationFn: async (id: string) => {
      const result = await apiRequest("POST", `/api/meetings/${id}/summarize`, {});
      return result;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/meetings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Success",
        description: `Meeting summarized. Created ${data.tasks.length} action items.`,
      });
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
        description: "Failed to summarize meeting",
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

  const resetForm = () => {
    setTitle("");
    setDate("");
    setTime("");
    setNotes("");
    setAttendees("");
  };

  const handleSubmit = () => {
    if (!title.trim() || !date.trim() || !time.trim()) {
      toast({
        title: "Error",
        description: "Title, date, and time are required",
        variant: "destructive",
      });
      return;
    }

    const attendeesList = attendees
      .split(",")
      .map((a) => a.trim())
      .filter(Boolean);

    createMeetingMutation.mutate({
      title,
      date,
      time,
      notes: notes || null,
      attendees: attendeesList.length > 0 ? attendeesList : null,
      actionItemsCount: "0",
    });
  };

  const handleViewSummary = (id: string) => {
    summarizeMeetingMutation.mutate(id);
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

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Meetings</h1>
          <p className="text-muted-foreground">
            AI-powered meeting summaries and action item extraction
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} data-testid="button-create-meeting">
          <Plus className="w-4 h-4 mr-2" />
          New Meeting
        </Button>
      </div>

      {meetings.length > 0 ? (
        <div className="grid gap-3">
          {meetings.map((meeting) => (
            <MeetingCard
              key={meeting.id}
              id={meeting.id}
              title={meeting.title}
              date={meeting.date}
              time={meeting.time}
              attendees={(meeting.attendees || []).map((name) => ({ name }))}
              actionItemsCount={parseInt(meeting.actionItemsCount || "0")}
              onViewSummary={handleViewSummary}
            />
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No meetings yet</h3>
          <p className="text-muted-foreground mb-6">
            Create a meeting and let AI extract action items automatically
          </p>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Meeting
          </Button>
        </Card>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create Meeting</DialogTitle>
            <DialogDescription>
              Add meeting details and notes for AI-powered summarization
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="meeting-title">Title *</Label>
              <Input
                id="meeting-title"
                placeholder="Sprint Planning"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                data-testid="input-meeting-title"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="meeting-date">Date *</Label>
                <Input
                  id="meeting-date"
                  placeholder="Nov 7, 2025"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  data-testid="input-meeting-date"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="meeting-time">Time *</Label>
                <Input
                  id="meeting-time"
                  placeholder="2:00 PM"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  data-testid="input-meeting-time"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="meeting-attendees">Attendees (comma-separated)</Label>
              <Input
                id="meeting-attendees"
                placeholder="John Doe, Jane Smith, ..."
                value={attendees}
                onChange={(e) => setAttendees(e.target.value)}
                data-testid="input-meeting-attendees"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="meeting-notes">Meeting Notes</Label>
              <Textarea
                id="meeting-notes"
                placeholder="Add notes here for AI to summarize and extract action items..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-[150px]"
                data-testid="input-meeting-notes"
              />
            </div>

            <Button
              onClick={handleSubmit}
              disabled={createMeetingMutation.isPending}
              className="w-full"
              data-testid="button-submit-meeting"
            >
              {createMeetingMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Create Meeting
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
