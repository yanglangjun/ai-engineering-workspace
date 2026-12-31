export interface Project {
  id: string;
  name: string;
  repositoryUrl: string;
  repositoryFullName: string;
  owner: string;
  repositoryName: string;
  defaultBranch: string;
  primaryLanguage: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}

export const PROJECT_STORAGE_KEY = "ai-engineering-workspace.projects.v1";
