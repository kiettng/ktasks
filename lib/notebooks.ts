import type { Project, ProjectDoc, Workspace } from './model.ts';

/** One-time, project-scoped migration; a deliberately deleted page stays deleted. */
export function initializeNotebook(project: Project, now = new Date().toISOString()): Project {
  if (project.docsInitialized) return project;
  const sections = project.docSections?.length ? project.docSections : [{ id: 'general', name: 'Chung' }];
  const docs: ProjectDoc[] = project.docs?.length ? project.docs.map(doc => ({ ...doc, sectionId: doc.sectionId ?? sections[0].id })) : [
    { id: 'overview', title: 'Tổng quan', content: '', sectionId: sections[0].id, createdAt: now, updatedAt: now },
  ];
  return { ...project, docSections: sections, docs, docsInitialized: true };
}
export function initializeNotebooks(data: Workspace, now = new Date().toISOString()): Workspace {
  if (data.projects.every(project => project.docsInitialized)) return data;
  return { ...data, projects: data.projects.map(project => initializeNotebook(project, now)) };
}
