import { useState } from "react";
import { X, Send, Sparkles, Zap, Calendar as CalendarIcon, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import aiAvatarUrl from "@assets/generated_images/AI_copilot_avatar_icon_8e50e768.png";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface AICopilotPanelProps {
  isOpen: boolean;
  onClose: () => void;
}

const quickActions = [
  { icon: CalendarIcon, label: "Plan my day", action: "plan_day" },
  { icon: FileText, label: "Summarize meeting", action: "summarize" },
  { icon: Zap, label: "Quick task", action: "quick_task" },
];

export function AICopilotPanel({ isOpen, onClose }: AICopilotPanelProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "Hi! I'm your AI copilot. I can help you plan your day, summarize meetings, create tasks, and more. What would you like to do?",
    },
  ]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if (!input.trim()) return;

    setMessages((prev) => [
      ...prev,
      { role: "user", content: input },
      {
        role: "assistant",
        content: "I'd help you with that! (This is a demo - full AI integration coming soon)",
      },
    ]);
    setInput("");
    console.log("Message sent:", input);
  };

  const handleQuickAction = (action: string) => {
    console.log("Quick action triggered:", action);
    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        content: `I'll help you with that! (${action} feature coming soon)`,
      },
    ]);
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed right-0 top-0 h-screen w-96 bg-card border-l border-card-border shadow-xl z-50 flex flex-col"
      data-testid="panel-ai-copilot"
    >
      <div className="flex items-center justify-between p-4 border-b border-card-border">
        <div className="flex items-center gap-3">
          <Avatar className="w-8 h-8">
            <AvatarImage src={aiAvatarUrl} alt="AI Copilot" />
            <AvatarFallback>AI</AvatarFallback>
          </Avatar>
          <div>
            <h2 className="font-semibold text-sm">AI Copilot</h2>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-muted-foreground">Online</span>
            </div>
          </div>
        </div>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          data-testid="button-close-copilot"
        >
          <X className="w-5 h-5" />
        </Button>
      </div>

      <div className="p-4 border-b border-card-border">
        <p className="text-xs text-muted-foreground mb-3">Quick Actions</p>
        <div className="flex flex-wrap gap-2">
          {quickActions.map((action) => (
            <Badge
              key={action.action}
              variant="outline"
              className="gap-2 cursor-pointer hover-elevate active-elevate-2"
              onClick={() => handleQuickAction(action.action)}
              data-testid={`button-quick-${action.action}`}
            >
              <action.icon className="w-3 h-3" />
              {action.label}
            </Badge>
          ))}
        </div>
      </div>

      <ScrollArea className="flex-1 p-4">
        <div className="space-y-4">
          {messages.map((message, idx) => (
            <div
              key={idx}
              className={`flex gap-3 ${message.role === "user" ? "justify-end" : ""}`}
            >
              {message.role === "assistant" && (
                <Avatar className="w-8 h-8">
                  <AvatarImage src={aiAvatarUrl} />
                  <AvatarFallback>AI</AvatarFallback>
                </Avatar>
              )}
              <div
                className={`rounded-lg p-3 max-w-[80%] ${
                  message.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted"
                }`}
              >
                <p className="text-sm">{message.content}</p>
              </div>
            </div>
          ))}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-card-border">
        <div className="flex gap-2">
          <Textarea
            placeholder="Ask me anything... (Shift + Enter for new line)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            }}
            className="resize-none min-h-[60px]"
            data-testid="input-copilot-message"
          />
          <Button
            onClick={handleSend}
            size="icon"
            disabled={!input.trim()}
            data-testid="button-send-message"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  );
}
