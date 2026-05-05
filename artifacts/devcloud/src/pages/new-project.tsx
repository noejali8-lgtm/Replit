import { useState } from "react";
import { useCreateProject } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { Rocket, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function NewProject() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createProject = useCreateProject();
  
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [language, setLanguage] = useState("typescript");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) return;

    createProject.mutate({
      data: { name, description, language }
    }, {
      onSuccess: (project) => {
        toast({ title: "Project Created", description: "Initializing IDE..." });
        setLocation(`/projects/${project.id}/ide`);
      },
      onError: (err) => {
        toast({ title: "Error", description: "Failed to create project", variant: "destructive" });
      }
    });
  };

  return (
    <Layout>
      <div className="p-8 max-w-2xl mx-auto w-full space-y-8 mt-12">
        <div>
          <Link href="/projects" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4 mr-2" /> Back to projects
          </Link>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Rocket className="w-8 h-8 text-primary" />
            Initialize Project
          </h1>
          <p className="text-muted-foreground mt-2">Provision a new cloud environment.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 bg-card/30 p-8 rounded-xl border border-border/50 backdrop-blur">
          <div className="space-y-2">
            <Label htmlFor="name">Project Name</Label>
            <Input 
              id="name" 
              value={name} 
              onChange={e => setName(e.target.value)} 
              placeholder="e.g. quantum-engine" 
              className="bg-background border-border/50 focus-visible:ring-primary font-mono"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description (Optional)</Label>
            <Textarea 
              id="description" 
              value={description} 
              onChange={e => setDescription(e.target.value)} 
              placeholder="What does this service do?" 
              className="bg-background border-border/50 resize-none"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="language">Environment Runtime</Label>
            <Select value={language} onValueChange={setLanguage}>
              <SelectTrigger id="language" className="bg-background border-border/50 font-mono">
                <SelectValue placeholder="Select runtime" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="typescript">TypeScript (Node.js)</SelectItem>
                <SelectItem value="python">Python 3</SelectItem>
                <SelectItem value="go">Go</SelectItem>
                <SelectItem value="rust">Rust</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Button 
            type="submit" 
            className="w-full gap-2 mt-4" 
            disabled={createProject.isPending || !name}
            data-testid="btn-submit-project"
          >
            {createProject.isPending ? "Provisioning..." : "Launch Environment"}
          </Button>
        </form>
      </div>
    </Layout>
  );
}
