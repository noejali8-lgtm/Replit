import { useState, useEffect, useRef } from "react";
import { useParams } from "wouter";
import { 
  useGetProject, 
  useListFiles, 
  useUpdateFile,
  useCreateFile,
  useCreateOpenaiConversation,
  useDeployProject
} from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { FileCode, File, FolderOpen, Play, Bot, Send, Settings, Terminal, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";

export default function IDE() {
  const { id } = useParams<{ id: string }>();
  const projectId = parseInt(id || "0", 10);
  const { toast } = useToast();

  const { data: project, isLoading: projectLoading } = useGetProject(projectId);
  const { data: files, isLoading: filesLoading } = useListFiles(projectId);
  const updateFile = useUpdateFile();
  const deployProject = useDeployProject();

  const [activeFileId, setActiveFileId] = useState<number | null>(null);
  const [fileContents, setFileContents] = useState<Record<number, string>>({});
  
  const [chatOpen, setChatOpen] = useState(true);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<{role: string, content: string}[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const createConversation = useCreateOpenaiConversation();

  // Initialize file contents
  useEffect(() => {
    if (files) {
      const initial: Record<number, string> = {};
      files.forEach(f => {
        if (fileContents[f.id] === undefined) {
          initial[f.id] = f.content;
        }
      });
      setFileContents(prev => ({ ...prev, ...initial }));
      
      if (!activeFileId && files.length > 0) {
        setActiveFileId(files[0].id);
      }
    }
  }, [files]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleContentChange = (id: number, val: string) => {
    setFileContents(prev => ({ ...prev, [id]: val }));
  };

  const handleSave = () => {
    if (!activeFileId || fileContents[activeFileId] === undefined) return;
    updateFile.mutate({
      id: projectId,
      data: { content: fileContents[activeFileId] }
    } as any, {
      onSuccess: () => {
        toast({ title: "Saved", description: "File saved successfully." });
      }
    });
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.key === "s" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        handleSave();
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [activeFileId, fileContents, handleSave]);

  const handleDeploy = () => {
    deployProject.mutate({ id: projectId } as any, {
      onSuccess: () => {
        toast({ title: "Deploying", description: "Deployment started." });
      }
    });
  };

  const sendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || isStreaming) return;
    
    let currentConvId = conversationId;
    
    if (!currentConvId) {
      try {
        const conv = await createConversation.mutateAsync({ data: { title: `Project ${projectId} Chat` } });
        currentConvId = conv.id;
        setConversationId(conv.id);
      } catch (err) {
        toast({ title: "Error", description: "Failed to start chat.", variant: "destructive" });
        return;
      }
    }

    const userMessage = chatInput;
    setChatInput("");
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsStreaming(true);

    try {
      const res = await fetch(`/api/openai/conversations/${currentConvId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMessage }),
      });
      
      const reader = res.body?.getReader();
      if (!reader) throw new Error("No reader");
      
      const decoder = new TextDecoder();
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        const chunk = decoder.decode(value);
        const lines = chunk.split("\n").filter(l => l.startsWith("data: "));
        
        for (const line of lines) {
          const data = JSON.parse(line.slice(6));
          if (data.content) {
            setMessages(prev => {
              const newMsgs = [...prev];
              newMsgs[newMsgs.length - 1].content += data.content;
              return newMsgs;
            });
          }
          if (data.done) break;
        }
      }
    } catch (err) {
      console.error(err);
      toast({ title: "Chat Error", description: "Stream failed.", variant: "destructive" });
    } finally {
      setIsStreaming(false);
    }
  };

  if (projectLoading) {
    return <Layout hideSidebar><div className="flex items-center justify-center h-full"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div></Layout>;
  }

  const activeFile = files?.find(f => f.id === activeFileId);

  return (
    <Layout hideSidebar>
      <div className="flex flex-col h-full bg-[#0d1117] text-foreground">
        {/* Top Header */}
        <header className="h-12 border-b border-border/40 flex items-center justify-between px-4 shrink-0 bg-[#0a0d14]">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-foreground" onClick={() => window.history.back()}>
              <Terminal className="w-4 h-4" />
            </Button>
            <span className="font-semibold text-sm tracking-wide text-primary">{project?.name}</span>
            <div className="flex gap-1 ml-4">
              <span className="text-xs px-2 py-0.5 rounded bg-muted/50 text-muted-foreground border border-border/50">
                {project?.language}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" className="h-8 gap-2 text-xs" onClick={() => setChatOpen(!chatOpen)}>
              <Bot className="w-4 h-4" /> Copilot
            </Button>
            <Button 
              size="sm" 
              className="h-8 gap-2 bg-primary/20 text-primary hover:bg-primary/30 border border-primary/30 text-xs"
              onClick={handleDeploy}
              disabled={deployProject.isPending}
            >
              {deployProject.isPending ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />} 
              Deploy
            </Button>
          </div>
        </header>

        <div className="flex flex-1 overflow-hidden">
          {/* File Tree */}
          <aside className="w-60 flex flex-col border-r border-border/40 bg-[#0a0d14] shrink-0">
            <div className="h-9 flex items-center px-4 text-xs font-semibold text-muted-foreground border-b border-border/40 uppercase tracking-wider">
              Explorer
            </div>
            <div className="flex-1 overflow-y-auto py-2">
              {filesLoading ? (
                <div className="px-4 space-y-2"><Skeleton className="h-6 w-full bg-card/20" /></div>
              ) : (
                files?.map(file => (
                  <button
                    key={file.id}
                    onClick={() => setActiveFileId(file.id)}
                    className={cn(
                      "w-full flex items-center gap-2 px-4 py-1.5 text-sm text-left transition-colors",
                      activeFileId === file.id ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/20"
                    )}
                  >
                    <FileCode className={cn("w-4 h-4 shrink-0", activeFileId === file.id ? "text-primary" : "text-muted-foreground/70")} />
                    <span className="truncate font-mono text-xs">{file.name}</span>
                  </button>
                ))
              )}
            </div>
          </aside>

          {/* Editor */}
          <main className="flex-1 flex flex-col min-w-0 bg-[#0d1117] relative">
            {activeFileId && activeFile ? (
              <>
                <div className="h-9 flex items-center px-4 border-b border-border/40 bg-[#0a0d14] shrink-0 gap-4">
                  <div className="text-sm font-mono text-muted-foreground flex items-center gap-2">
                    <FileCode className="w-4 h-4" />
                    {activeFile.name}
                  </div>
                  <div className="ml-auto text-xs text-muted-foreground opacity-50 flex items-center gap-1">
                    <kbd className="font-sans border border-border/50 rounded px-1">Ctrl+S</kbd> to save
                  </div>
                </div>
                <div className="flex-1 relative">
                  <textarea
                    value={fileContents[activeFileId] || ""}
                    onChange={(e) => handleContentChange(activeFileId, e.target.value)}
                    className="absolute inset-0 w-full h-full bg-transparent p-6 font-mono text-sm leading-relaxed text-[#c9d1d9] resize-none outline-none focus:ring-0 whitespace-pre"
                    spellCheck={false}
                    data-testid="editor-textarea"
                  />
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-muted-foreground">
                Select a file to edit
              </div>
            )}
          </main>

          {/* AI Copilot Panel */}
          {chatOpen && (
            <aside className="w-80 flex flex-col border-l border-border/40 bg-[#0a0d14] shrink-0 transition-all duration-300">
              <div className="h-9 flex items-center px-4 text-xs font-semibold text-muted-foreground border-b border-border/40 uppercase tracking-wider flex-shrink-0">
                Copilot
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.length === 0 ? (
                  <div className="text-center text-sm text-muted-foreground mt-10">
                    <Bot className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    How can I help you code today?
                  </div>
                ) : (
                  messages.map((msg, i) => (
                    <div key={i} className={cn("text-sm flex flex-col gap-1", msg.role === "user" ? "items-end" : "items-start")}>
                      <span className="text-xs text-muted-foreground uppercase">{msg.role}</span>
                      <div className={cn(
                        "px-3 py-2 rounded-lg max-w-[90%] whitespace-pre-wrap font-sans",
                        msg.role === "user" ? "bg-primary/20 text-primary-foreground border border-primary/20" : "bg-muted/30 border border-border/50 text-foreground"
                      )}>
                        {msg.content}
                      </div>
                    </div>
                  ))
                )}
                <div ref={messagesEndRef} />
              </div>

              <div className="p-3 border-t border-border/40 bg-[#0d1117] shrink-0">
                <form onSubmit={sendChatMessage} className="flex gap-2">
                  <Input 
                    value={chatInput}
                    onChange={e => setChatInput(e.target.value)}
                    placeholder="Ask Copilot..." 
                    className="flex-1 bg-muted/20 border-border/50 h-9 text-sm focus-visible:ring-primary/50"
                    disabled={isStreaming}
                  />
                  <Button type="submit" size="icon" className="h-9 w-9 shrink-0" disabled={isStreaming || !chatInput.trim()}>
                    {isStreaming ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </form>
              </div>
            </aside>
          )}
        </div>
      </div>
    </Layout>
  );
}
