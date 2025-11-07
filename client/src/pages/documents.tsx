import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Plus, FileText, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import type { Document } from "@shared/schema";

export default function Documents() {
  const { toast } = useToast();
  const { user, isLoading: authLoading } = useAuth();
  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  const { data: documents = [], isLoading } = useQuery<Document[]>({
    queryKey: ["/api/documents"],
    enabled: !!user,
  });

  const createDocumentMutation = useMutation({
    mutationFn: async (data: any) => {
      await apiRequest("POST", "/api/documents", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      toast({
        title: "Success",
        description: "Document created successfully",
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
        description: "Failed to create document",
        variant: "destructive",
      });
    },
  });

  const processDocumentMutation = useMutation({
    mutationFn: async (id: string) => {
      const result = await apiRequest("POST", `/api/documents/${id}/process`, {});
      return result;
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ["/api/documents"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Success",
        description: `Document processed. Created ${data.tasks.length} tasks.`,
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
        description: "Failed to process document",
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
    setContent("");
  };

  const handleSubmit = () => {
    if (!title.trim() || !content.trim()) {
      toast({
        title: "Error",
        description: "Title and content are required",
        variant: "destructive",
      });
      return;
    }

    createDocumentMutation.mutate({
      title,
      content,
      aiProcessed: false,
    });
  };

  const handleProcess = (id: string) => {
    processDocumentMutation.mutate(id);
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
          <h1 className="text-3xl font-semibold mb-2">Documents</h1>
          <p className="text-muted-foreground">
            Convert unstructured notes into actionable tasks with AI
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} data-testid="button-create-document">
          <Plus className="w-4 h-4 mr-2" />
          New Document
        </Button>
      </div>

      {documents.length > 0 ? (
        <div className="grid gap-4">
          {documents.map((doc: Document) => (
            <Card key={doc.id} className="p-4 hover-elevate" data-testid={`card-document-${doc.id}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-medium text-sm mb-1">{doc.title}</h3>
                  <p className="text-xs text-muted-foreground line-clamp-2">
                    {doc.content}
                  </p>
                </div>
                {doc.aiProcessed && (
                  <Badge variant="secondary" className="gap-1 ml-4">
                    <Sparkles className="w-3 h-3" />
                    Processed
                  </Badge>
                )}
              </div>
              {!doc.aiProcessed && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleProcess(doc.id)}
                  disabled={processDocumentMutation.isPending}
                  data-testid={`button-process-${doc.id}`}
                >
                  {processDocumentMutation.isPending && (
                    <Loader2 className="w-3 h-3 mr-2 animate-spin" />
                  )}
                  <Sparkles className="w-3 h-3 mr-2" />
                  Process with AI
                </Button>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-12 text-center">
          <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No documents yet</h3>
          <p className="text-muted-foreground mb-6">
            Add unstructured notes and let AI convert them into tasks
          </p>
          <Button onClick={() => setCreateOpen(true)}>
            <Plus className="w-4 h-4 mr-2" />
            Create Document
          </Button>
        </Card>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create Document</DialogTitle>
            <DialogDescription>
              Add unstructured notes, voice-to-text, or chat logs for AI processing
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="doc-title">Title *</Label>
              <Input
                id="doc-title"
                placeholder="Meeting notes, brainstorm, etc."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                data-testid="input-document-title"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="doc-content">Content *</Label>
              <Textarea
                id="doc-content"
                placeholder="Paste your unstructured notes here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[250px]"
                data-testid="input-document-content"
              />
              <p className="text-xs text-muted-foreground">
                AI will analyze your content and extract actionable tasks
              </p>
            </div>

            <Button
              onClick={handleSubmit}
              disabled={createDocumentMutation.isPending}
              className="w-full"
              data-testid="button-submit-document"
            >
              {createDocumentMutation.isPending && (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              )}
              Create Document
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
