import { Router, type IRouter } from "express";
import { eq, count, desc } from "drizzle-orm";
import { db, projects, projectFiles, deployments } from "@workspace/db";
import {
  CreateProjectBody,
  UpdateProjectBody,
  GetProjectParams,
  UpdateProjectParams,
  DeleteProjectParams,
  ListFilesParams,
  CreateFileBody,
  CreateFileParams,
  GetFileParams,
  UpdateFileBody,
  UpdateFileParams,
  DeleteFileParams,
  DeployProjectParams,
  ListDeploymentsParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/projects", async (req, res): Promise<void> => {
  const rows = await db.select().from(projects).orderBy(desc(projects.updatedAt));
  res.json(rows);
});

router.post("/projects", async (req, res): Promise<void> => {
  const parsed = CreateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [project] = await db.insert(projects).values(parsed.data).returning();
  res.status(201).json(project);
});

router.get("/projects/:id", async (req, res): Promise<void> => {
  const params = GetProjectParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [project] = await db.select().from(projects).where(eq(projects.id, params.data.id));
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(project);
});

router.patch("/projects/:id", async (req, res): Promise<void> => {
  const params = UpdateProjectParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateProjectBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [project] = await db
    .update(projects)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(projects.id, params.data.id))
    .returning();
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.json(project);
});

router.delete("/projects/:id", async (req, res): Promise<void> => {
  const params = DeleteProjectParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [project] = await db.delete(projects).where(eq(projects.id, params.data.id)).returning();
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  res.sendStatus(204);
});

router.get("/projects/:id/files", async (req, res): Promise<void> => {
  const params = ListFilesParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const files = await db
    .select()
    .from(projectFiles)
    .where(eq(projectFiles.projectId, params.data.id))
    .orderBy(projectFiles.path);
  res.json(files);
});

router.post("/projects/:id/files", async (req, res): Promise<void> => {
  const params = CreateFileParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = CreateFileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [file] = await db
    .insert(projectFiles)
    .values({ ...parsed.data, projectId: params.data.id, content: parsed.data.content ?? "" })
    .returning();
  res.status(201).json(file);
});

router.get("/projects/:id/files/:fileId", async (req, res): Promise<void> => {
  const params = GetFileParams.safeParse({ id: req.params.id, fileId: req.params.fileId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [file] = await db
    .select()
    .from(projectFiles)
    .where(eq(projectFiles.id, params.data.fileId));
  if (!file) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.json(file);
});

router.patch("/projects/:id/files/:fileId", async (req, res): Promise<void> => {
  const params = UpdateFileParams.safeParse({ id: req.params.id, fileId: req.params.fileId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const parsed = UpdateFileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  const [file] = await db
    .update(projectFiles)
    .set({ ...parsed.data, updatedAt: new Date() })
    .where(eq(projectFiles.id, params.data.fileId))
    .returning();
  if (!file) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.json(file);
});

router.delete("/projects/:id/files/:fileId", async (req, res): Promise<void> => {
  const params = DeleteFileParams.safeParse({ id: req.params.id, fileId: req.params.fileId });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [file] = await db
    .delete(projectFiles)
    .where(eq(projectFiles.id, params.data.fileId))
    .returning();
  if (!file) {
    res.status(404).json({ error: "File not found" });
    return;
  }
  res.sendStatus(204);
});

router.post("/projects/:id/deploy", async (req, res): Promise<void> => {
  const params = DeployProjectParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [project] = await db.select().from(projects).where(eq(projects.id, params.data.id));
  if (!project) {
    res.status(404).json({ error: "Project not found" });
    return;
  }
  const [deployment] = await db
    .insert(deployments)
    .values({ projectId: params.data.id, status: "building" })
    .returning();

  // Simulate deployment completing
  setTimeout(async () => {
    const deployUrl = `https://${project.name.toLowerCase().replace(/\s+/g, "-")}.devcloud.app`;
    await db
      .update(deployments)
      .set({ status: "success", url: deployUrl, completedAt: new Date() })
      .where(eq(deployments.id, deployment.id));
    await db
      .update(projects)
      .set({ status: "deployed", deployedUrl: deployUrl, updatedAt: new Date() })
      .where(eq(projects.id, params.data.id));
  }, 3000);

  res.status(201).json(deployment);
});

router.get("/projects/:id/deployments", async (req, res): Promise<void> => {
  const params = ListDeploymentsParams.safeParse({ id: req.params.id });
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const rows = await db
    .select()
    .from(deployments)
    .where(eq(deployments.projectId, params.data.id))
    .orderBy(desc(deployments.createdAt));
  res.json(rows);
});

router.get("/dashboard/stats", async (_req, res): Promise<void> => {
  const [projectStats] = await db
    .select({ total: count() })
    .from(projects);
  const [activeStats] = await db
    .select({ total: count() })
    .from(projects)
    .where(eq(projects.status, "active"));
  const [deploymentStats] = await db
    .select({ total: count() })
    .from(deployments);
  const [successStats] = await db
    .select({ total: count() })
    .from(deployments)
    .where(eq(deployments.status, "success"));
  const [fileStats] = await db
    .select({ total: count() })
    .from(projectFiles);

  const recentProjects = await db
    .select()
    .from(projects)
    .orderBy(desc(projects.updatedAt))
    .limit(5);

  const recentActivity = recentProjects.map((p) => ({
    type: "project",
    projectName: p.name,
    description: `Project ${p.status}`,
    timestamp: p.updatedAt,
  }));

  res.json({
    totalProjects: projectStats?.total ?? 0,
    activeProjects: activeStats?.total ?? 0,
    totalDeployments: deploymentStats?.total ?? 0,
    successfulDeployments: successStats?.total ?? 0,
    totalFiles: fileStats?.total ?? 0,
    recentActivity,
  });
});

export default router;
