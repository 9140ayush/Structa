/**
 * POST /api/chat
 *
 * Grounded repository chat endpoint using native Gemini streaming.
 * Supports both Workspace Mode (ObjectId) and Explorer Mode (canonicalKey).
 *
 * Rules.md §2: AI calls never from Client Components.
 * Rules.md §2: All external input validated with Zod.
 * Rules.md §3: Rate limiting is a correctness requirement, not polish.
 * Architecture.md §8: Users cannot query repos outside their organization.
 */
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { connectToDatabase } from "@/lib/mongodb";
import { Repository } from "@/models/Repository";
import { PublicRepository } from "@/models/PublicRepository";
import { Module } from "@/models/Module";
import { ChatSession } from "@/models/ChatSession";
import { chatLimiter } from "@/lib/ratelimit";
import { getOrCreateOrganization } from "@/lib/auth-sync";
import {
  streamChat,
  GEMINI_MODEL,
  DEFAULT_CHAT_MAX_TOKENS,
  type ChatMessage as GeminiChatMessage,
} from "@/lib/ai/gemini";
import mongoose from "mongoose";

// ---------------------------------------------------------------------------
// Input validation
// ---------------------------------------------------------------------------

const NodeContextSchema = z.object({
  nodeId: z.string(),
  nodeName: z.string(),
  nodePath: z.string(),
  nodeKind: z.string(),
  nodeSummary: z.string().optional(),
  importsCount: z.number().optional(),
  importedByCount: z.number().optional(),
  loc: z.number().optional(),
  complexityScore: z.number().optional(),
});

const ChatRequestSchema = z.object({
  repoId: z.string().min(1, "repoId is required"),
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().min(1).max(6000),
      }),
    )
    .min(1, "At least one message is required")
    .max(50, "Message history too long"),
  contextMode: z.enum(["repository", "module", "file"]).optional().default("repository"),
  moduleId: z.string().optional(),
  filePath: z.string().optional(),
  nodeContext: NodeContextSchema.optional(),
});

// ---------------------------------------------------------------------------
// Intent Classification (lightweight, no extra AI call)
// ---------------------------------------------------------------------------

type IntentCategory =
  | "REPOSITORY_SPECIFIC"
  | "GENERAL_PROGRAMMING"
  | "CROSS_REPOSITORY"
  | "UNRELATED";

const GENERAL_PROGRAMMING_PATTERNS = [
  /\b(what is|explain|difference between|how does|define|example of)\b.*\b(polymorphism|inheritance|interface|abstract|closure|recursion|async|promise|callback|design pattern|solid|dry|rest|api|http|tcp|sql|nosql|docker|kubernetes|ci\/cd|git|algorithm|complexity|big.?o)\b/i,
  /\bwhat is (a |an )?(class|function|variable|method|constructor|interface|enum|struct|type|generic|lambda)\b/i,
];

const UNRELATED_PATTERNS = [
  /\b(weather|cricket|football|soccer|sport|match|score|temperature|rain|forecast)\b/i,
  /\b(recipe|cook|food|restaurant|hotel|travel|flight|book a|write an email|compose)\b/i,
  /\b(capital of|president of|prime minister|population of|country|continent)\b/i,
  /\b(stock price|bitcoin|crypto|exchange rate|currency)\b/i,
];

const CROSS_REPO_PATTERNS = [
  /\bin (my |the )?(structa|another|other|different|separate)\s+(project|repo|repository|app|application)\b/i,
  /\b(structa|another project|other repo)\b.*\b(auth|code|implement|works?)\b/i,
];

function classifyIntent(lastUserMessage: string, repoName: string): IntentCategory {
  const msg = lastUserMessage.toLowerCase();

  for (const p of UNRELATED_PATTERNS) {
    if (p.test(msg)) return "UNRELATED";
  }

  for (const p of CROSS_REPO_PATTERNS) {
    if (p.test(msg)) {
      // Only flag if the other repo name appears and doesn't match current repo
      const lowerRepo = repoName.toLowerCase();
      if (!msg.includes(lowerRepo)) return "CROSS_REPOSITORY";
    }
  }

  for (const p of GENERAL_PROGRAMMING_PATTERNS) {
    if (p.test(msg)) return "GENERAL_PROGRAMMING";
  }

  return "REPOSITORY_SPECIFIC";
}

// ---------------------------------------------------------------------------
// Route Handler
// ---------------------------------------------------------------------------

export async function POST(req: NextRequest): Promise<Response> {
  // ------------------------------------------------------------------
  // 1. Auth & Mode Detection
  // ------------------------------------------------------------------
  const { userId, orgId } = await auth();

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid request." },
      { status: 400 },
    );
  }

  const { repoId, messages, contextMode, moduleId, filePath, nodeContext } = parsed.data;

  // Mode detection: canonicalKey containing slash indicates Explorer Mode
  const isExplorer = repoId.includes("/");

  if (!isExplorer && !userId) {
    return NextResponse.json({ error: "Unauthorized. Please log in." }, { status: 401 });
  }

  // ------------------------------------------------------------------
  // 2. Rate limiting (fail-open if Redis unavailable)
  // ------------------------------------------------------------------
  if (userId) {
    try {
      const { success, limit, remaining, reset } = await chatLimiter.limit(userId);
      if (!success) {
        return NextResponse.json(
          { error: "Rate limit exceeded. Maximum 60 chat requests per hour." },
          {
            status: 429,
            headers: {
              "X-RateLimit-Limit": String(limit),
              "X-RateLimit-Remaining": String(remaining),
              "X-RateLimit-Reset": String(reset),
            },
          },
        );
      }
    } catch (rlErr: unknown) {
      console.warn("[chat] Rate limiter unavailable, failing open:", rlErr);
    }
  }

  // ------------------------------------------------------------------
  // 3. Database fetch & Grounding
  // ------------------------------------------------------------------
  await connectToDatabase();

  let targetRepoObjectId: mongoose.Types.ObjectId;
  let repoName: string;
  let repoUrl: string;
  let repoDescription = "";
  let groundingModules: Array<{
    path: string;
    summary: string;
    complexityScore: number;
    loc: number;
  }> = [];
  const pathToModuleId = new Map<string, string>();

  if (isExplorer) {
    const canonicalKey = repoId.toLowerCase();
    const cachedRepo = await PublicRepository.findOne({ canonicalKey });

    if (!cachedRepo) {
      return NextResponse.json({ error: "Repository not found in cache." }, { status: 404 });
    }
    if (cachedRepo.isPrivate) {
      return NextResponse.json({ error: "Private repositories are denied." }, { status: 403 });
    }

    targetRepoObjectId = cachedRepo._id as mongoose.Types.ObjectId;
    repoName = cachedRepo.name;
    repoUrl = cachedRepo.url;
    repoDescription = cachedRepo.description ?? "";

    const nodes = cachedRepo.graphPayload?.nodes || [];
    const fileNodes = nodes.filter((n) => n.kind === "file" && n.summary);
    fileNodes.sort((a, b) => (b.complexityScore || 0) - (a.complexityScore || 0));
    const topFileNodes = fileNodes.slice(0, 40);

    groundingModules = topFileNodes.map((n) => ({
      path: n.path,
      summary: n.summary || "",
      complexityScore: n.complexityScore || 0,
      loc: n.loc || 0,
    }));

    nodes.forEach((n) => {
      pathToModuleId.set(n.path, n.id);
    });
  } else {
    const dbOrg = await getOrCreateOrganization(orgId, userId!);
    const repo = await Repository.findOne({
      _id: new mongoose.Types.ObjectId(repoId),
      orgId: dbOrg._id,
    });

    if (!repo) {
      return NextResponse.json(
        { error: "Repository not found or access denied." },
        { status: 404 },
      );
    }

    targetRepoObjectId = repo._id as mongoose.Types.ObjectId;
    repoName = repo.name;
    repoUrl = repo.url;
    repoDescription = (repo as unknown as Record<string, unknown>).description as string ?? "";

    const baseQuery = {
      repoId: repo._id,
      summaryStatus: "done" as const,
      type: "file" as const,
      summary: { $ne: "" },
    };

    if (contextMode === "module" && moduleId && mongoose.Types.ObjectId.isValid(moduleId)) {
      const targetModule = await Module.findOne({
        _id: new mongoose.Types.ObjectId(moduleId),
        repoId: repo._id,
      })
        .select("path summary complexityScore loc")
        .lean();

      const relatedModules = await Module.find(baseQuery)
        .sort({ complexityScore: -1 })
        .limit(25)
        .select("path summary complexityScore loc")
        .lean();

      const combined = targetModule
        ? [
            targetModule as { path: string; summary: string; complexityScore: number; loc: number },
            ...(
              relatedModules as Array<{
                path: string;
                summary: string;
                complexityScore: number;
                loc: number;
              }>
            ).filter((m) => m.path !== (targetModule as { path: string }).path),
          ]
        : (relatedModules as Array<{
            path: string;
            summary: string;
            complexityScore: number;
            loc: number;
          }>);

      groundingModules = combined as Array<{
        path: string;
        summary: string;
        complexityScore: number;
        loc: number;
      }>;
    } else if (contextMode === "file" && filePath) {
      const safePattern = filePath.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const fileModules = await Module.find({
        ...baseQuery,
        path: { $regex: safePattern, $options: "i" },
      })
        .limit(5)
        .select("path summary complexityScore loc")
        .lean();

      const remaining = await Module.find(baseQuery)
        .sort({ complexityScore: -1 })
        .limit(35)
        .select("path summary complexityScore loc")
        .lean();

      const filePathSet = new Set((fileModules as Array<{ path: string }>).map((m) => m.path));
      groundingModules = [
        ...fileModules,
        ...(
          remaining as Array<{
            path: string;
            summary: string;
            complexityScore: number;
            loc: number;
          }>
        ).filter((m) => !filePathSet.has(m.path)),
      ] as Array<{ path: string; summary: string; complexityScore: number; loc: number }>;
    } else {
      const modules = await Module.find(baseQuery)
        .sort({ complexityScore: -1 })
        .limit(50)
        .select("path summary complexityScore loc")
        .lean();

      groundingModules = modules as Array<{
        path: string;
        summary: string;
        complexityScore: number;
        loc: number;
      }>;
    }

    const allModulePaths = await Module.find({ repoId: repo._id }).select("_id path").lean();
    allModulePaths.forEach((m) => {
      pathToModuleId.set(m.path, (m._id as mongoose.Types.ObjectId).toString());
    });
  }

  // ------------------------------------------------------------------
  // 4. Intent classification
  // ------------------------------------------------------------------
  const lastUserMsg = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const intent = classifyIntent(lastUserMsg, repoName);

  // ------------------------------------------------------------------
  // 5. Build system prompt
  // ------------------------------------------------------------------
  const systemPrompt = buildSystemPrompt(
    repoName,
    repoUrl,
    repoDescription,
    groundingModules,
    intent,
    contextMode,
    nodeContext,
  );

  // ------------------------------------------------------------------
  // 6. Build Gemini message history
  //    Map "assistant" → "model" for Gemini's expected role names
  // ------------------------------------------------------------------
  const geminiMessages: GeminiChatMessage[] = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    content: m.content,
  }));

  // ------------------------------------------------------------------
  // 7. Stream response via native Gemini streaming
  // ------------------------------------------------------------------
  const model = process.env.GEMINI_MODEL ?? GEMINI_MODEL;

  // Buffer to collect full text for persistence
  let fullText = "";
  const pathToModuleIdSnapshot = new Map(pathToModuleId);

  const geminiStream = streamChat(geminiMessages, {
    model,
    maxTokens: DEFAULT_CHAT_MAX_TOKENS,
    temperature: 0.3,
    systemPrompt,
  });

  // Wrap the Gemini stream so we can intercept chunks for persistence
  const encoder = new TextEncoder();
  const captureStream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const reader = geminiStream.getReader();
      const decoder = new TextDecoder();

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;
          controller.enqueue(encoder.encode(chunk));
        }
        controller.close();

        // Persist after stream completes (non-blocking)
        if (userId && targetRepoObjectId) {
          void persistChatSession(
            targetRepoObjectId,
            userId,
            messages,
            fullText,
            pathToModuleIdSnapshot,
          );
        }
      } catch (err) {
        console.error("[chat] Stream capture error:", err);
        controller.close();
      }
    },
  });

  return new Response(captureStream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function persistChatSession(
  repoId: mongoose.Types.ObjectId,
  userId: string,
  userMessages: Array<{ role: string; content: string }>,
  assistantResponse: string,
  pathToModuleId: Map<string, string>,
): Promise<void> {
  try {
    const citedPaths = extractCitedPaths(assistantResponse, pathToModuleId);
    const lastUserMessage = [...userMessages].reverse().find((m) => m.role === "user");

    await ChatSession.findOneAndUpdate(
      { repoId, userId },
      {
        $push: {
          messages: {
            $each: [
              ...(lastUserMessage
                ? [
                    {
                      role: "user" as const,
                      content: lastUserMessage.content,
                      citedModuleIds: [],
                      createdAt: new Date(),
                    },
                  ]
                : []),
              {
                role: "assistant" as const,
                content: assistantResponse,
                citedModuleIds: citedPaths,
                createdAt: new Date(),
              },
            ],
          },
        },
      },
      { upsert: true, new: true },
    );
  } catch (persistErr) {
    console.error("[chat] Failed to persist chat session:", persistErr);
  }
}

type ModuleGrounding = { path: string; summary: string; complexityScore: number; loc: number };

function buildSystemPrompt(
  repoName: string,
  repoUrl: string,
  repoDescription: string,
  modules: ModuleGrounding[],
  intent: IntentCategory,
  contextMode: "repository" | "module" | "file" = "repository",
  nodeContext?: {
    nodeId: string;
    nodeName: string;
    nodePath: string;
    nodeKind: string;
    nodeSummary?: string;
    importsCount?: number;
    importedByCount?: number;
    loc?: number;
    complexityScore?: number;
  },
): string {
  // ---- Node context (3D graph selected node) ----
  const nodeSection = nodeContext
    ? `\n## Currently Selected Module\nThe user has selected this specific module in the 3D dependency graph:\n- **File:** \`${nodeContext.nodePath}\`\n- **Type:** ${nodeContext.nodeKind}\n- **Complexity:** ${nodeContext.complexityScore ?? "N/A"}/10\n- **Lines of Code:** ${nodeContext.loc ?? "N/A"}\n- **Imports:** ${nodeContext.importsCount ?? "N/A"} modules\n- **Imported by:** ${nodeContext.importedByCount ?? "N/A"} modules${nodeContext.nodeSummary ? `\n- **Summary:** ${nodeContext.nodeSummary}` : ""}\n\nFocus your response on this module unless the user asks about something else.\n`
    : "";

  // ---- Module context ----
  const moduleContext =
    modules.length > 0
      ? modules
          .map(
            (m) =>
              `### ${m.path}\nComplexity: ${m.complexityScore}/10 | LOC: ${m.loc}\nSummary: ${m.summary}`,
          )
          .join("\n\n")
      : "No module summaries available yet. The user should run a sync to generate them.";

  const modeLabel =
    contextMode === "module"
      ? "MODULE-FOCUSED"
      : contextMode === "file"
        ? "FILE-FOCUSED"
        : "REPOSITORY-WIDE";

  // ---- Intent-aware instructions ----
  let intentInstructions = "";
  if (intent === "GENERAL_PROGRAMMING") {
    intentInstructions = `
## Intent: General Programming Question
The user is asking a general programming question not specific to this repository.
Answer using your general programming knowledge. After your general answer, optionally add a brief note if you can relate the concept to the repository above (only if relevant and verifiable from the module data provided).
Do NOT force a repository connection where there isn't one.`;
  } else if (intent === "CROSS_REPOSITORY") {
    intentInstructions = `
## Intent: Cross-Repository Question
The user may be asking about a different repository or project.
Clarify that you can only answer questions about "${repoName}" in this session.
Suggest they open the other repository in Structa to ask about it.`;
  } else if (intent === "UNRELATED") {
    intentInstructions = `
## Intent: Off-Topic Question
The user is asking something unrelated to software development or this repository.
Respond briefly and helpfully:
"I'm Structa's repository-focused AI assistant. I can help with your codebase, architecture, dependencies, debugging and programming questions. For unrelated tasks, please use a dedicated assistant."
You may still provide a concise factual answer for simple general knowledge questions if appropriate.`;
  } else {
    intentInstructions = `
## Intent: Repository-Specific Question
Ground your answer in the actual module data provided below.
Never invent file names, functions, APIs or dependencies that do not appear in the module list.
If the information is not in the module data, say clearly: "I couldn't find sufficient information in the currently indexed repository to verify this."
Do not mix context from other repositories or sessions.`;
  }

  return `You are Structa's AI assistant — an expert software architect helping developers understand codebases.

You are currently analyzing the repository: **"${repoName}"** (${repoUrl})${repoDescription ? `\nDescription: ${repoDescription}` : ""}

You are operating in **${modeLabel}** context mode.
${intentInstructions}
${nodeSection}
## Formatting Guidelines
- Use Markdown for all responses: headings, bullet points, numbered steps, bold for key terms
- For code snippets, use fenced code blocks with the correct language tag
- When referencing a file from the module list, wrap the path: **[[path:src/lib/auth.ts]]** — this makes it clickable in the UI
- For simple questions, give a focused direct answer. For complex questions, structure your response with sections.
- Response length should match question complexity. Never give a one-line answer to a detailed architecture question.

## Repository Modules (${modules.length} indexed files, sorted by complexity)

${moduleContext}`;
}

function extractCitedPaths(text: string, pathToModuleId: Map<string, string>): string[] {
  const matches = text.matchAll(/\[\[path:([^\]]+)\]\]/g);
  const cited = new Set<string>();
  for (const match of matches) {
    const path = match[1]?.trim();
    if (path && pathToModuleId.has(path)) {
      cited.add(pathToModuleId.get(path)!);
    }
  }
  return Array.from(cited);
}
