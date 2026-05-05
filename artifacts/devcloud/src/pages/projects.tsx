import { useListProjects } from "@workspace/api-client-react";
import { Layout } from "@/components/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Code2, Play, ExternalLink, Plus, Terminal } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Projects() {
  const { data: projects, isLoading } = useListProjects();

  return (
    <Layout>
      <div className="p-8 max-w-6xl mx-auto w-full space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Projects</h1>
            <p className="text-muted-foreground mt-2">Manage your development environments.</p>
          </div>
          <Link href="/new-project">
            <Button className="gap-2" data-testid="btn-new-project">
              <Plus className="w-4 h-4" /> New Project
            </Button>
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Skeleton key={i} className="h-48 rounded-xl bg-card border border-border" />
            ))}
          </div>
        ) : projects?.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center border border-dashed border-border rounded-xl">
            <Terminal className="w-12 h-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium">No projects found</h3>
            <p className="text-sm text-muted-foreground mt-2 max-w-sm">Create your first project to launch a cloud development environment.</p>
            <Link href="/new-project" className="mt-6">
              <Button>Create Project</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects?.map((project) => (
              <Card key={project.id} className="bg-card/40 border-border/50 hover:border-primary/50 transition-all flex flex-col group">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg group-hover:text-primary transition-colors">{project.name}</CardTitle>
                    <StatusBadge status={project.status} />
                  </div>
                  <div className="text-sm text-muted-foreground line-clamp-2 mt-2 h-10">
                    {project.description || "No description provided."}
                  </div>
                </CardHeader>
                <CardContent className="mt-auto pt-4 flex flex-col gap-4">
                  <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
                    <Code2 className="w-3 h-3" /> {project.language}
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/projects/${project.id}/ide`} className="flex-1">
                      <Button variant="secondary" className="w-full gap-2 bg-secondary/50 hover:bg-secondary">
                        <Terminal className="w-4 h-4" /> Open IDE
                      </Button>
                    </Link>
                    {project.deployedUrl && (
                      <Button variant="outline" size="icon" asChild>
                        <a href={project.deployedUrl} target="_blank" rel="noreferrer">
                          <ExternalLink className="w-4 h-4 text-muted-foreground" />
                        </a>
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatusBadge({ status }: { status: string }) {
  switch (status) {
    case "active":
      return <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20">Active</Badge>;
    case "deploying":
      return <Badge variant="outline" className="bg-yellow-500/10 text-yellow-500 border-yellow-500/20">Deploying</Badge>;
    case "deployed":
      return <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20">Deployed</Badge>;
    case "archived":
      return <Badge variant="outline" className="bg-muted text-muted-foreground border-border">Archived</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}
