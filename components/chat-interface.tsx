"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import {
  Send,
  Mic,
  Paperclip,
  Sparkles,
  Menu,
  Code2,
  Layers,
  Terminal,
  Cpu,
  Copy,
  Check,
  Volume2,
  ArrowUpRight,
  ThumbsUp,
  ThumbsDown,
  Trash2,
  ChevronDown,
  Zap,
  Bot,
  User,
} from "lucide-react";
import { useUI } from "@/store/use-ui-store";
import { ThemeToggle } from "@/components/theme-toggle";

export interface MessageItem {
  id: string;
  role: "user" | "assistant" | "system";
  content: string;
  feedback?: "like" | "dislike" | null;
  createdAt?: string;
}

interface ChatInterfaceProps {
  chatId?: string;
  initialMessages?: MessageItem[];
  chatTitle?: string;
}


/* -------------------------------------------------------------------------- */
/*                            Code Block Component                            */
/* -------------------------------------------------------------------------- */
function CodeBlock({ code, language }: { code: string; language?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="my-3 rounded-lg border border-zinc-800 bg-zinc-950 overflow-hidden text-zinc-100 shadow-sm font-mono">
      {/* Code Header Bar */}
      <div className="flex items-center justify-between px-3.5 py-1.5 bg-zinc-900 border-b border-zinc-800/80 text-[11px] text-zinc-400">
        <div className="flex items-center gap-2">
          <Code2 className="w-3.5 h-3.5 text-emerald-400" />
          <span className="font-medium lowercase">{language || "code"}</span>
        </div>
        <button
          onClick={handleCopy}
          className="flex items-center gap-1 px-2 py-0.5 rounded text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
          title="Copy code snippet"
        >
          {copied ? (
            <>
              <Check className="w-3 h-3 text-emerald-400" />
              <span className="text-emerald-400 font-sans text-[10px]">Copied</span>
            </>
          ) : (
            <>
              <Copy className="w-3 h-3" />
              <span className="font-sans text-[10px]">Copy</span>
            </>
          )}
        </button>
      </div>

      {/* Code Body */}
      <pre className="p-3.5 text-xs overflow-x-auto leading-relaxed text-zinc-200 custom-scrollbar">
        <code>{code}</code>
      </pre>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/*                      Formatted Markdown Parser Component                   */
/* -------------------------------------------------------------------------- */
function FormattedMarkdown({ content, isUser }: { content: string; isUser?: boolean }) {
  // Regex to split code blocks ```lang ... ```
  const parts = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className={`space-y-2 text-sm leading-relaxed ${isUser ? "text-white dark:text-zinc-900" : "text-zinc-800 dark:text-zinc-200"}`}>
      {parts.map((part, index) => {
        if (part.startsWith("```") && part.endsWith("```")) {
          // Parse code block
          const lines = part.slice(3, -3).trim().split("\n");
          const firstLine = lines[0].trim();
          const hasLang = firstLine && !firstLine.includes(" ") && !firstLine.includes(";") && !firstLine.includes("(");
          const language = hasLang ? firstLine : "code";
          const code = hasLang ? lines.slice(1).join("\n") : lines.join("\n");

          return <CodeBlock key={index} code={code} language={language} />;
        }

        // Standard text lines rendering
        const lines = part.split("\n");
        return (
          <div key={index} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              if (!line.trim()) return <div key={lineIdx} className="h-1" />;

              // Blockquotes
              if (line.startsWith("> ")) {
                return (
                  <blockquote
                    key={lineIdx}
                    className="border-l-2 border-emerald-500/70 pl-3 py-0.5 my-1 text-zinc-600 dark:text-zinc-400 italic bg-emerald-500/5 rounded-r-md text-xs"
                  >
                    {renderInlineText(line.slice(2))}
                  </blockquote>
                );
              }

              // Headings
              if (line.startsWith("### ")) {
                return (
                  <h4 key={lineIdx} className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mt-2 mb-1">
                    {renderInlineText(line.slice(4))}
                  </h4>
                );
              }
              if (line.startsWith("## ")) {
                return (
                  <h3 key={lineIdx} className="text-base font-semibold tracking-tight text-zinc-900 dark:text-zinc-100 mt-2 mb-1">
                    {renderInlineText(line.slice(3))}
                  </h3>
                );
              }

              // Bullet List Items
              if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
                const bulletText = line.trim().slice(2);
                return (
                  <div key={lineIdx} className="flex items-start gap-2 pl-1 my-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-2 shrink-0" />
                    <span>{renderInlineText(bulletText)}</span>
                  </div>
                );
              }

              // Standard Paragraph
              return <p key={lineIdx}>{renderInlineText(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

/* Helper to render inline code and bolding */
function renderInlineText(text: string) {
  // Split inline code `code`
  const codeParts = text.split(/(`[^`]+`)/g);

  return codeParts.map((part, i) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={i}
          className="font-mono text-[12px] px-1.5 py-0.5 rounded bg-zinc-200/80 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 border border-zinc-300/60 dark:border-zinc-700 font-medium mx-0.5"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Process bold text **text**
    const boldParts = part.split(/(\*\*[^*]+\*\*)/g);
    return boldParts.map((bPart, j) => {
      if (bPart.startsWith("**") && bPart.endsWith("**")) {
        return (
          <strong key={j} className="font-semibold text-zinc-900 dark:text-zinc-100">
            {bPart.slice(2, -2)}
          </strong>
        );
      }
      return bPart;
    });
  });
}

/* -------------------------------------------------------------------------- */
/*                           Main Chat Interface Component                    */
/* -------------------------------------------------------------------------- */
export function ChatInterface({
  chatId,
  initialMessages = [],
  chatTitle = "Mobile Dev Assistant",
}: ChatInterfaceProps) {
  const { isVoiceMode, toggleVoiceMode, openMobileSidebar } = useUI();
  const router = useRouter();
  const queryClient = useQueryClient();

  const [messages, setMessages] = useState<MessageItem[]>(initialMessages);
  const [input, setInput] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [selectedModel, setSelectedModel] = useState("Chai Mobile v1.5");
  const [showModelDropdown, setShowModelDropdown] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Available AI models
  const models = [
    { id: "Chai Mobile v1.5", desc: "Fast & optimized for React Native & Expo" },
    { id: "Claude 3.5 Sonnet", desc: "Deep mobile architecture & refactoring" },
    { id: "Gemini 1.5 Pro", desc: "Native iOS (Swift) & Android (Kotlin) expert" },
  ];

  // Sync initial messages if chatId changes
  useEffect(() => {
    setMessages(initialMessages);
  }, [initialMessages, chatId]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isGenerating]);

  // Handle textarea height auto-adjust
  const handleInput = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        200
      )}px`;
    }
  };

  const handleSubmit = async (e?: React.FormEvent, promptOverride?: string) => {
    if (e) e.preventDefault();
    const query = (promptOverride || input).trim();
    if (!query || isGenerating) return;

    let activeChatId = chatId;
    setIsGenerating(true);

    try {
      // 1. If we are on the home page (no chatId), create a new chat first
      if (!activeChatId) {
        const createRes = await fetch("/api/chats", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: query.length > 30 ? `${query.slice(0, 30)}...` : query,
            modelUsed: selectedModel,
          }),
        });
        const createData = await createRes.json();
        if (!createData.success || !createData.chat?.id) {
          throw new Error("Could not initialize chat session");
        }
        activeChatId = createData.chat.id;
        // Invalidate chats list query in background
        queryClient.invalidateQueries({ queryKey: ["chats"] });
      }

      // 2. Optimistically append user message to local state
      const userMessage: MessageItem = {
        id: Date.now().toString(),
        role: "user",
        content: query,
        createdAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      };

      setMessages((prev) => [...prev, userMessage]);
      setInput("");
      if (textareaRef.current) textareaRef.current.style.height = "auto";

      // 3. Post to the real messages API
      const response = await fetch(`/api/chats/${activeChatId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: query }),
      });
      const data = await response.json();

      if (data.success && data.assistantMessage) {
        // Map assistant message
        const assistantMessage: MessageItem = {
          id: data.assistantMessage.id,
          role: "assistant",
          content: data.assistantMessage.content,
          feedback: data.assistantMessage.feedback,
          createdAt: new Date(data.assistantMessage.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        };
        // Update user message with real database id if needed
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === userMessage.id
              ? {
                  ...msg,
                  id: data.userMessage.id,
                  createdAt: new Date(data.userMessage.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
                }
              : msg
          ).concat(assistantMessage)
        );
      } else {
        throw new Error(data.error || "Failed to generate AI response");
      }

      // If we created a new chat, redirect the user to it
      if (!chatId && activeChatId) {
        router.push(`/chat/${activeChatId}`);
      }
    } catch (err) {
      console.error(err);
      // Append an error message block
      setMessages((prev) => [
        ...prev,
        {
          id: `error-${Date.now()}`,
          role: "system",
          content: "⚠️ Network Error: Unable to send message or get a response. Please check your connection and try again.",
        },
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleFeedback = async (messageId: string, feedback: "like" | "dislike" | null) => {
    try {
      const res = await fetch(`/api/messages/${messageId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ feedback }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === messageId ? { ...msg, feedback } : msg
          )
        );
      }
    } catch (error) {
      console.error("Error setting feedback:", error);
    }
  };

  const handleCopyMessage = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleClearChat = async () => {
    if (messages.length === 0 || !chatId) return;
    if (window.confirm("Are you sure you want to delete this chat history?")) {
      try {
        const res = await fetch(`/api/chats/${chatId}`, { method: "DELETE" });
        const data = await res.json();
        if (data.success) {
          queryClient.invalidateQueries({ queryKey: ["chats"] });
          router.push("/");
        }
      } catch (err) {
        console.error("Failed to delete chat:", err);
      }
    }
  };


  const starterTopics = [
    {
      icon: <Layers className="w-5 h-5 text-sky-500" />,
      category: "Navigation & Router",
      title: "Expo Router Tabs & Stacks",
      prompt:
        "Explain how file-based routing works in Expo Router v3, including tabs and stack screen layouts with TypeScript.",
    },
    {
      icon: <Zap className="w-5 h-5 text-emerald-500" />,
      category: "Animations & Gestures",
      title: "Reanimated v3 Gesture Drag",
      prompt:
        "Give me a step-by-step tutorial on creating smooth gesture-driven drag animations using React Native Reanimated v3.",
    },
    {
      icon: <Terminal className="w-5 h-5 text-purple-500" />,
      category: "Builds & CI/CD",
      title: "EAS Build & Profiles",
      prompt:
        "How do I set up eas.json for building separate preview and production iOS/Android native app binaries?",
    },
    {
      icon: <Cpu className="w-5 h-5 text-amber-500" />,
      category: "Native Architecture",
      title: "Expo Modules & TurboModules",
      prompt:
        "What is the difference between legacy bridge modules and new architecture Expo Modules API in React Native?",
    },
  ];

  const quickActionChips = [
    { label: "✨ Explain Code", prompt: "Can you review and explain how this React Native component works step by step?" },
    { label: "⚡ Add Reanimated", prompt: "How do I convert this standard React Native layout into a smooth Reanimated v3 animation?" },
    { label: "🐛 Debug Error", prompt: "Help me resolve a native React Native build / Hermes JS engine runtime crash." },
    { label: "📦 EAS Config", prompt: "Write an optimized eas.json configuration file for iOS TestFlight and Android Internal Testing." },
  ];

  return (
    <div className="flex-1 flex flex-col h-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 overflow-hidden transition-colors duration-150 relative">
      {/* 1. Frosted Glass Top Header Bar */}
      <header className="h-14 px-4 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md flex items-center justify-between z-20 shrink-0 select-none">
        <div className="flex items-center gap-3">
          <button
            onClick={openMobileSidebar}
            className="md:hidden p-1.5 rounded-md text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            aria-label="Open sidebar menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Model Selector Pill Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowModelDropdown(!showModelDropdown)}
              className="flex items-center gap-2 px-2.5 py-1 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-800/60 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span className="text-xs font-semibold tracking-tight text-zinc-800 dark:text-zinc-200">
                {selectedModel}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400" />
            </button>

            {/* Model Selection Dropdown Menu */}
            {showModelDropdown && (
              <div className="absolute top-full left-0 mt-1.5 w-64 p-1 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xl z-50">
                <div className="px-3 py-1.5 text-[10px] font-semibold uppercase text-zinc-400 tracking-wider">
                  Select AI Engine
                </div>
                {models.map((m) => (
                  <button
                    key={m.id}
                    onClick={() => {
                      setSelectedModel(m.id);
                      setShowModelDropdown(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors flex flex-col gap-0.5 cursor-pointer ${
                      selectedModel === m.id
                        ? "bg-zinc-100 dark:bg-zinc-800 font-semibold text-zinc-900 dark:text-zinc-100"
                        : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50 text-zinc-600 dark:text-zinc-400"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{m.id}</span>
                      {selectedModel === m.id && (
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                      )}
                    </div>
                    <span className="text-[10px] text-zinc-400 font-normal">
                      {m.desc}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Header Action Bar */}
        <div className="flex items-center gap-2">
          {/* Clear Chat Button */}
          {messages.length > 0 && (
            <button
              onClick={handleClearChat}
              className="p-1.5 rounded-md text-zinc-500 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
              title="Clear conversation"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}

          {/* Theme Switcher */}
          <ThemeToggle />

          {/* Voice Mode Switcher Pill */}
          <button
            onClick={toggleVoiceMode}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium border transition-all cursor-pointer ${
              isVoiceMode
                ? "bg-emerald-500/10 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-300 border-emerald-500/40"
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border-zinc-300/80 dark:border-zinc-700 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            }`}
          >
            {isVoiceMode ? (
              <>
                <Volume2 className="w-3.5 h-3.5 animate-pulse text-emerald-500" />
                <span>Voice Active</span>
              </>
            ) : (
              <>
                <Mic className="w-3.5 h-3.5 text-zinc-500 dark:text-zinc-400" />
                <span>Voice Mode</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* 2. Main Chat Feed Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 custom-scrollbar">
        {messages.length === 0 ? (
          /* Modern Developer Hero Starter State */
          <div className="max-w-3xl mx-auto min-h-full flex flex-col justify-center py-6">
            {/* Hero Ambient Glow Header */}
            <div className="text-center mb-8 space-y-3 relative">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-black text-white dark:bg-white dark:text-black shadow-lg mb-2 relative group transition-transform duration-300 hover:scale-105">
                <Sparkles className="w-7 h-7 text-emerald-400 dark:text-emerald-600 animate-pulse" />
              </div>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
                What are we building in mobile today?
              </h2>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-lg mx-auto leading-relaxed">
                Your interactive AI pair-programmer for React Native, Expo Router, native iOS/Android builds, and gesture animations.
              </p>
            </div>

            {/* Starter Topics Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-2xl mx-auto">
              {starterTopics.map((topic, index) => (
                <button
                  key={index}
                  onClick={() => handleSubmit(undefined, topic.prompt)}
                  className="group text-left p-4 rounded-xl border border-zinc-200/90 dark:border-zinc-800/90 bg-white/90 dark:bg-zinc-900/60 hover:bg-zinc-50 dark:hover:bg-zinc-800/80 hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-200 shadow-xs flex flex-col justify-between cursor-pointer active:scale-[0.99]"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800/80 border border-zinc-200/50 dark:border-zinc-700/50">
                      {topic.icon}
                    </div>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 border border-zinc-200/60 dark:border-zinc-700/60">
                      {topic.category}
                    </span>
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 mb-1 flex items-center justify-between group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                      <span>{topic.title}</span>
                      <ArrowUpRight className="w-4 h-4 text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                      {topic.prompt}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* Messages Feed */
          <div className="max-w-3xl mx-auto space-y-6 pb-6">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 sm:gap-4 ${
                  msg.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {/* Assistant Avatar */}
                {msg.role === "assistant" && (
                  <div className="w-8 h-8 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold text-xs shrink-0 shadow-sm border border-zinc-200 dark:border-zinc-800">
                    <Bot className="w-4 h-4 text-emerald-400 dark:text-emerald-600" />
                  </div>
                )}

                {/* Message Container */}
                <div className="flex flex-col gap-1 max-w-[88%] sm:max-w-[82%]">
                  {/* Message Bubble Card */}
                  <div
                    className={`relative rounded-2xl p-4 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 rounded-tr-xs shadow-xs"
                        : "bg-white dark:bg-zinc-900 border border-zinc-200/90 dark:border-zinc-800/90 text-zinc-900 dark:text-zinc-100 rounded-tl-xs shadow-xs"
                    }`}
                  >
                    <FormattedMarkdown content={msg.content} isUser={msg.role === "user"} />
                  </div>

                  {/* Assistant Action Bar & Timestamp */}
                  {msg.role === "assistant" && (
                    <div className="flex items-center justify-between px-1 text-[11px] text-zinc-400">
                      <span className="text-[10px] text-zinc-400">{msg.createdAt}</span>
                      <div className="flex items-center gap-1">
                        {/* Copy Action */}
                        <button
                          onClick={() => handleCopyMessage(msg.content, msg.id)}
                          className="p-1 rounded hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                          title="Copy response"
                        >
                          {copiedId === msg.id ? (
                            <Check className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>

                         {/* Thumbs Up */}
                         <button
                           onClick={() => handleFeedback(msg.id, msg.feedback === "like" ? null : "like")}
                           className={`p-1 rounded hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer ${
                             msg.feedback === "like" ? "text-emerald-500" : "hover:text-zinc-700 dark:hover:text-zinc-200"
                           }`}
                           title="Good response"
                         >
                           <ThumbsUp className="w-3.5 h-3.5" />
                         </button>
 
                         {/* Thumbs Down */}
                         <button
                           onClick={() => handleFeedback(msg.id, msg.feedback === "dislike" ? null : "dislike")}
                           className={`p-1 rounded hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors cursor-pointer ${
                             msg.feedback === "dislike" ? "text-rose-500" : "hover:text-zinc-700 dark:hover:text-zinc-200"
                           }`}
                           title="Bad response"
                         >
                           <ThumbsDown className="w-3.5 h-3.5" />
                         </button>
                      </div>
                    </div>
                  )}

                  {/* User Timestamp */}
                  {msg.role === "user" && (
                    <span className="text-[10px] text-zinc-400 text-right px-1">
                      {msg.createdAt}
                    </span>
                  )}
                </div>

                {/* User Avatar */}
                {msg.role === "user" && (
                  <div className="w-8 h-8 rounded-xl bg-zinc-200 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 flex items-center justify-center font-semibold text-xs shrink-0">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            ))}

            {/* Generating Loading State */}
            {isGenerating && (
              <div className="flex gap-3 sm:gap-4 items-center">
                <div className="w-8 h-8 rounded-xl bg-black text-white dark:bg-white dark:text-black flex items-center justify-center font-bold text-xs shrink-0 shadow-sm">
                  <Bot className="w-4 h-4 text-emerald-400 dark:text-emerald-600 animate-spin" />
                </div>
                <div className="px-4 py-3 rounded-2xl rounded-tl-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-xs text-zinc-500 flex items-center gap-2">
                  <div className="flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "0s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "0.2s" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-bounce" style={{ animationDelay: "0.4s" }} />
                  </div>
                  <span>Chai AI is thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </main>

      {/* 3. Floating Input Bar & Dock */}
      <footer className="p-3 sm:p-4 bg-transparent shrink-0 transition-colors duration-150">
        <div className="max-w-3xl mx-auto space-y-2">
          {/* Quick Command Suggestion Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 custom-scrollbar text-xs">
            {quickActionChips.map((chip, idx) => (
              <button
                key={idx}
                onClick={() => setInput(chip.prompt)}
                className="whitespace-nowrap px-2.5 py-1 rounded-full border border-zinc-200/90 dark:border-zinc-800/90 bg-white/80 dark:bg-zinc-900/80 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 hover:text-zinc-900 dark:hover:text-zinc-100 transition-colors text-[11px] font-medium cursor-pointer shadow-2xs"
              >
                {chip.label}
              </button>
            ))}
          </div>

          {/* Elevated Floating Form Dock */}
          <form
            onSubmit={(e) => handleSubmit(e)}
            className="relative flex flex-col rounded-2xl border border-zinc-300/90 dark:border-zinc-700/80 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md focus-within:border-zinc-500 dark:focus-within:border-zinc-500 transition-all shadow-lg overflow-hidden"
          >
            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={handleInput}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              placeholder="Ask about React Native, Expo Router, EAS, Reanimated..."
              className="w-full p-3.5 bg-transparent resize-none text-sm text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none custom-scrollbar min-h-[52px] max-h-[200px]"
            />

            {/* Bottom Form Action Dock Bar */}
            <div className="px-3.5 pb-2.5 flex items-center justify-between border-t border-zinc-100 dark:border-zinc-800/60 pt-2">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  className="p-1.5 rounded-lg text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                  title="Attach file / code snippet"
                >
                  <Paperclip className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={toggleVoiceMode}
                  className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                    isVoiceMode
                      ? "text-emerald-500 bg-emerald-50 dark:bg-emerald-950/60"
                      : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800"
                  }`}
                  title={isVoiceMode ? "Voice mode enabled" : "Switch to voice"}
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-400 hidden sm:inline">
                  Press Enter ↵
                </span>
                <button
                  type="submit"
                  disabled={!input.trim() || isGenerating}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-black text-white dark:bg-white dark:text-black font-semibold text-xs hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:hover:opacity-40 transition-all shadow-xs cursor-pointer disabled:cursor-not-allowed"
                >
                  <span>Send</span>
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </form>

          <div className="text-[11px] text-center text-zinc-400 dark:text-zinc-500 pt-0.5">
            chaiwithmobile.ai • Optimized for React Native & Expo developers
          </div>
        </div>
      </footer>
    </div>
  );
}
