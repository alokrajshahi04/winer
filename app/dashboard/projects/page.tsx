"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/Button";
import { ProjectCard } from "@/components/features/ProjectCard";
import type { Project } from "@/lib/types";

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [error, setError] = useState("");
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("winer:projects") || "[]");
      if (!Array.isArray(saved) || saved.some(p => !p || typeof p.name !== "string" ||
        typeof p.id !== "string" || p.status !== "idea" || !Array.isArray(p.stack) || !Array.isArray(p.milestones))) throw new Error();
      setProjects(saved);
    } catch { setError("Could not read local projects. Check storage before making changes."); }
  }, []);
  function persist(next: Project[]) {
    try { localStorage.setItem("winer:projects", JSON.stringify(next)); setProjects(next); return true; }
    catch { setError("Could not save. Check browser storage and try again."); return false; }
  }
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProject, setNewProject] = useState({ name: "", description: "", stack: "" });

  const handleAddProject = () => {
    if (!newProject.name.trim() || error) return;
    const project: Project = {
      id: Date.now().toString(),
      userId: "local",
      name: newProject.name.trim(),
      description: newProject.description,
      status: "idea",
      stack: newProject.stack.split(",").map((s) => s.trim()).filter(Boolean),
      milestones: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    if (!persist([...projects, project])) return;
    setNewProject({ name: "", description: "", stack: "" });
    setShowAddForm(false);
  };

  return (
    <div>
      <div className="flex flex-wrap gap-4 items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Projects</h1>
          <p className="text-sm text-gray-400 mt-1">Stored in this browser. Choose one when you draft your brief.</p>
        </div>
        <Button onClick={() => setShowAddForm(!showAddForm)} variant={showAddForm ? "ghost" : "primary"}>
          {showAddForm ? "Cancel" : "+ Add project"}
        </Button>
      </div>
      {error && <p role="alert">{error}</p>}
      {showAddForm && (
        <div className="glass rounded-2xl p-6 mb-6">
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Project name</label>
              <input value={newProject.name} onChange={(e) => setNewProject({ ...newProject, name: e.target.value })} className="w-full px-4 py-2.5 bg-surface-raised border border-white/10 rounded-xl text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500" placeholder="My awesome startup" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Description</label>
              <textarea value={newProject.description} onChange={(e) => setNewProject({ ...newProject, description: e.target.value })} className="w-full px-4 py-2.5 bg-surface-raised border border-white/10 rounded-xl text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500 min-h-[80px]" placeholder="What are you building?" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1">Tech stack (comma-separated)</label>
              <input value={newProject.stack} onChange={(e) => setNewProject({ ...newProject, stack: e.target.value })} className="w-full px-4 py-2.5 bg-surface-raised border border-white/10 rounded-xl text-sm text-white placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500" placeholder="React, Node.js, PostgreSQL" />
            </div>
            <Button disabled={!newProject.name.trim() || !!error} onClick={handleAddProject}>Add project</Button>
          </div>
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {projects.map((project) => (
          <div key={project.id} className="break-words min-w-0">
            <ProjectCard project={project} />
            <Button variant="ghost" size="sm" onClick={() => {
              if (confirm("Remove this project from your device?")) persist(projects.filter(p => p.id !== project.id));
            }}>Remove project</Button>
          </div>
        ))}
      </div>
      {projects.length === 0 && (
        <div className="text-center py-16">
          <span className="text-4xl">📁</span>
          <p className="text-gray-400 mt-4">No projects yet. Add one so your co-founder can help!</p>
        </div>
      )}
    </div>
  );
}
