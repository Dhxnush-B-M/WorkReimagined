import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export interface TaskSuggestion {
  title: string;
  priority: "urgent" | "high" | "medium" | "low";
  reasoning: string;
  assignee?: string;
  dueDate?: string;
}

export interface MeetingSummary {
  summary: string;
  actionItems: Array<{
    title: string;
    owner?: string;
    priority: "urgent" | "high" | "medium" | "low";
  }>;
  decisions: string[];
  risks: string[];
}

export interface DocumentProcessing {
  tasks: TaskSuggestion[];
  structuredContent: string;
}

export async function generateTaskFromNaturalLanguage(input: string): Promise<TaskSuggestion> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an AI assistant that helps create tasks from natural language. Analyze the input and extract:
- A clear, actionable task title
- Priority level (urgent, high, medium, low)
- Reasoning for the priority
- Suggested assignee if mentioned
- Due date if mentioned

Respond in JSON format: { "title": string, "priority": string, "reasoning": string, "assignee": string | null, "dueDate": string | null }`,
      },
      {
        role: "user",
        content: input,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0].message.content || "{}");
  return {
    title: result.title || input,
    priority: result.priority || "medium",
    reasoning: result.reasoning || "AI-generated task",
    assignee: result.assignee,
    dueDate: result.dueDate,
  };
}

export async function prioritizeTasks(tasks: Array<{ title: string; description?: string }>): Promise<Array<{ index: number; priority: "urgent" | "high" | "medium" | "low"; reasoning: string }>> {
  const taskList = tasks.map((t, idx) => `${idx}: ${t.title}${t.description ? ` - ${t.description}` : ''}`).join('\n');
  
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an AI task prioritization expert. Analyze the tasks and assign priorities based on urgency, dependencies, and impact.
Return JSON array: [{ "index": number, "priority": "urgent"|"high"|"medium"|"low", "reasoning": string }]`,
      },
      {
        role: "user",
        content: `Prioritize these tasks:\n${taskList}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0].message.content || '{"tasks": []}');
  return result.tasks || [];
}

export async function summarizeMeeting(notes: string): Promise<MeetingSummary> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an AI meeting assistant. Analyze meeting notes and extract:
- A concise summary
- Action items with owners and priorities
- Key decisions made
- Identified risks

Respond in JSON: {
  "summary": string,
  "actionItems": [{ "title": string, "owner": string | null, "priority": "urgent"|"high"|"medium"|"low" }],
  "decisions": string[],
  "risks": string[]
}`,
      },
      {
        role: "user",
        content: notes,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0].message.content || '{}');
  return {
    summary: result.summary || "No summary generated",
    actionItems: result.actionItems || [],
    decisions: result.decisions || [],
    risks: result.risks || [],
  };
}

export async function convertDocumentToTasks(content: string): Promise<DocumentProcessing> {
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an AI document processor. Convert unstructured notes into actionable tasks and structured content.
Extract meaningful tasks and organize the information.

Respond in JSON: {
  "tasks": [{ "title": string, "priority": "urgent"|"high"|"medium"|"low", "reasoning": string }],
  "structuredContent": string
}`,
      },
      {
        role: "user",
        content,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0].message.content || '{}');
  return {
    tasks: result.tasks || [],
    structuredContent: result.structuredContent || content,
  };
}

export async function generateDailyPlan(tasks: Array<{ title: string; priority: string; dueDate?: string }>): Promise<{ plan: string; suggestedOrder: number[] }> {
  const taskList = tasks.map((t, idx) => `${idx}: ${t.title} (${t.priority}${t.dueDate ? `, due: ${t.dueDate}` : ''})`).join('\n');
  
  const response = await openai.chat.completions.create({
    model: "gpt-5",
    messages: [
      {
        role: "system",
        content: `You are an AI productivity planner. Create an optimal daily plan based on task priorities and deadlines.
Respond in JSON: { "plan": string, "suggestedOrder": number[] }`,
      },
      {
        role: "user",
        content: `Create a daily plan for these tasks:\n${taskList}`,
      },
    ],
    response_format: { type: "json_object" },
  });

  const result = JSON.parse(response.choices[0].message.content || '{}');
  return {
    plan: result.plan || "No plan generated",
    suggestedOrder: result.suggestedOrder || tasks.map((_, idx) => idx),
  };
}
