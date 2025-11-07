import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertTaskSchema, insertMeetingSchema, insertDocumentSchema } from "@shared/schema";
import {
  generateTaskFromNaturalLanguage,
  prioritizeTasks,
  summarizeMeeting,
  convertDocumentToTasks,
  generateDailyPlan,
} from "./ai";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Task routes
  app.get("/api/tasks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getTasks(userId);
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post("/api/tasks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertTaskSchema.parse({ ...req.body, userId });
      const task = await storage.createTask(parsed);
      res.json(task);
    } catch (error: any) {
      console.error("Error creating task:", error);
      res.status(400).json({ message: error.message || "Failed to create task" });
    }
  });

  app.post("/api/tasks/from-text", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { text } = req.body;
      
      if (!text) {
        return res.status(400).json({ message: "Text is required" });
      }

      const suggestion = await generateTaskFromNaturalLanguage(text);
      const task = await storage.createTask({
        userId,
        title: suggestion.title,
        priority: suggestion.priority,
        aiSuggested: true,
        aiReasoning: suggestion.reasoning,
        assignee: suggestion.assignee || null,
        dueDate: suggestion.dueDate || null,
        completed: false,
      });

      res.json(task);
    } catch (error: any) {
      console.error("Error creating task from text:", error);
      res.status(500).json({ message: "Failed to create task from text" });
    }
  });

  app.post("/api/tasks/prioritize", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getTasks(userId);
      const incompleteTasks = tasks.filter(t => !t.completed);
      
      const priorities = await prioritizeTasks(incompleteTasks.map(t => ({
        title: t.title,
        description: t.description || undefined,
      })));

      const updates = await Promise.all(
        priorities.map(async (p) => {
          const task = incompleteTasks[p.index];
          if (task) {
            return await storage.updateTask(task.id, userId, {
              priority: p.priority,
              aiSuggested: true,
              aiReasoning: p.reasoning,
            });
          }
        })
      );

      res.json({ updated: updates.filter(Boolean).length });
    } catch (error: any) {
      console.error("Error prioritizing tasks:", error);
      res.status(500).json({ message: "Failed to prioritize tasks" });
    }
  });

  app.post("/api/tasks/daily-plan", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const tasks = await storage.getTasks(userId);
      const incompleteTasks = tasks.filter(t => !t.completed);
      
      const plan = await generateDailyPlan(incompleteTasks.map(t => ({
        title: t.title,
        priority: t.priority,
        dueDate: t.dueDate || undefined,
      })));

      res.json(plan);
    } catch (error: any) {
      console.error("Error generating daily plan:", error);
      res.status(500).json({ message: "Failed to generate daily plan" });
    }
  });

  app.patch("/api/tasks/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const task = await storage.updateTask(id, userId, req.body);
      
      if (!task) {
        return res.status(404).json({ message: "Task not found" });
      }

      res.json(task);
    } catch (error: any) {
      console.error("Error updating task:", error);
      res.status(400).json({ message: error.message || "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const deleted = await storage.deleteTask(id, userId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Task not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ message: "Failed to delete task" });
    }
  });

  // Meeting routes
  app.get("/api/meetings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const meetings = await storage.getMeetings(userId);
      res.json(meetings);
    } catch (error) {
      console.error("Error fetching meetings:", error);
      res.status(500).json({ message: "Failed to fetch meetings" });
    }
  });

  app.post("/api/meetings", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertMeetingSchema.parse({ ...req.body, userId });
      const meeting = await storage.createMeeting(parsed);
      res.json(meeting);
    } catch (error: any) {
      console.error("Error creating meeting:", error);
      res.status(400).json({ message: error.message || "Failed to create meeting" });
    }
  });

  app.post("/api/meetings/:id/summarize", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const meeting = await storage.getMeeting(id, userId);
      if (!meeting) {
        return res.status(404).json({ message: "Meeting not found" });
      }

      if (!meeting.notes) {
        return res.status(400).json({ message: "No notes to summarize" });
      }

      const summary = await summarizeMeeting(meeting.notes);
      
      // Update meeting with summary
      await storage.updateMeeting(id, userId, {
        summary: summary.summary,
        actionItemsCount: String(summary.actionItems.length),
      });

      // Create tasks from action items
      const tasks = await Promise.all(
        summary.actionItems.map(item =>
          storage.createTask({
            userId,
            title: item.title,
            priority: item.priority,
            assignee: item.owner || null,
            aiSuggested: true,
            aiReasoning: "Extracted from meeting",
            meetingId: id,
            completed: false,
          })
        )
      );

      res.json({ summary, tasks, decisions: summary.decisions, risks: summary.risks });
    } catch (error: any) {
      console.error("Error summarizing meeting:", error);
      res.status(500).json({ message: "Failed to summarize meeting" });
    }
  });

  app.delete("/api/meetings/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const deleted = await storage.deleteMeeting(id, userId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Meeting not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting meeting:", error);
      res.status(500).json({ message: "Failed to delete meeting" });
    }
  });

  // Document routes
  app.get("/api/documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const documents = await storage.getDocuments(userId);
      res.json(documents);
    } catch (error) {
      console.error("Error fetching documents:", error);
      res.status(500).json({ message: "Failed to fetch documents" });
    }
  });

  app.post("/api/documents", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertDocumentSchema.parse({ ...req.body, userId });
      const document = await storage.createDocument(parsed);
      res.json(document);
    } catch (error: any) {
      console.error("Error creating document:", error);
      res.status(400).json({ message: error.message || "Failed to create document" });
    }
  });

  app.post("/api/documents/:id/process", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const document = await storage.getDocument(id, userId);
      if (!document) {
        return res.status(404).json({ message: "Document not found" });
      }

      const processed = await convertDocumentToTasks(document.content);
      
      // Update document with processed content
      await storage.updateDocument(id, userId, {
        processedContent: processed.structuredContent,
        aiProcessed: true,
      });

      // Create tasks
      const tasks = await Promise.all(
        processed.tasks.map(task =>
          storage.createTask({
            userId,
            title: task.title,
            priority: task.priority,
            aiSuggested: true,
            aiReasoning: task.reasoning,
            documentId: id,
            completed: false,
          })
        )
      );

      res.json({ tasks, structuredContent: processed.structuredContent });
    } catch (error: any) {
      console.error("Error processing document:", error);
      res.status(500).json({ message: "Failed to process document" });
    }
  });

  app.delete("/api/documents/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const deleted = await storage.deleteDocument(id, userId);
      
      if (!deleted) {
        return res.status(404).json({ message: "Document not found" });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting document:", error);
      res.status(500).json({ message: "Failed to delete document" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
