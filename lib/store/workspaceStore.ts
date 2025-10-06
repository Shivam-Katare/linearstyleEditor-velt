"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WorkspaceDocument = {
  id: string;
  title: string;
  content: string;
  updatedAt: string;
};

export type Workspace = {
  id: string;
  name: string;
  createdAt: string;
  documents: Record<string, WorkspaceDocument>;
};

export interface WorkspaceStore {
  workspaces: Workspace[];
  activeWorkspaceId: string;
  createWorkspace: (name?: string) => Workspace;
  deleteWorkspace: (workspaceId: string) => void;
  switchWorkspace: (workspaceId: string) => void;
  renameWorkspace: (workspaceId: string, name: string) => void;
  upsertDocument: (
    documentId: string,
    payload: Partial<Omit<WorkspaceDocument, "id">>
  ) => void;
  getWorkspaceById: (workspaceId: string) => Workspace | undefined;
  getActiveWorkspace: () => Workspace | undefined;
}

export const DEFAULT_DOCUMENT_ID = "document-primary";
const DEFAULT_WORKSPACE_ID = "workspace-default";

export const DEFAULT_DOCUMENT_CONTENT = `
  <div>
    <p>Hi there,</p>
    <p>
      Thanks for subscribing! We're excited to have you on board. Stay tuned
      for updates, news, and exclusive content delivered straight to your inbox.
    </p>
    <p>
      In the meantime, why not check out our latest blog post?
    </p>
  </div>
  <div>
    <p>You’re receiving this email because you signed up on our website.</p>
    <p>Unsubscribe at any time by clicking <a href="#">here</a>.</p>
    <br>
    <p>Cheers,<br>The Team</p>
  </div>
`;

const generateId = (prefix: string) =>
  `${prefix}-${Math.random().toString(36).slice(2, 10)}`;

const buildDefaultWorkspace = (): Workspace => {
  const timestamp = new Date().toISOString();
  return {
    id: DEFAULT_WORKSPACE_ID,
    name: "DevRel",
    createdAt: timestamp,
    documents: {
      [DEFAULT_DOCUMENT_ID]: {
        id: DEFAULT_DOCUMENT_ID,
        title: "All Post Doc",
        content: DEFAULT_DOCUMENT_CONTENT,
        updatedAt: timestamp,
      },
    },
  };
};

export const useWorkspaceStore = create<WorkspaceStore>()(
  persist(
    (set, get) => ({
      workspaces: [buildDefaultWorkspace()],
      activeWorkspaceId: DEFAULT_WORKSPACE_ID,
      createWorkspace: (name?: string) => {
        const workspaceName =
          name?.trim() && name.trim().length > 0
            ? name.trim()
            : `Workspace ${get().workspaces.length + 1}`;
        const workspaceId = generateId("workspace");
        const timestamp = new Date().toISOString();

        const newWorkspace: Workspace = {
          id: workspaceId,
          name: workspaceName,
          createdAt: timestamp,
          documents: {
            [DEFAULT_DOCUMENT_ID]: {
              id: DEFAULT_DOCUMENT_ID,
              title: "All Post Doc",
              content: "",
              updatedAt: timestamp,
            },
          },
        };

        set((state) => ({
          workspaces: [...state.workspaces, newWorkspace],
          activeWorkspaceId: newWorkspace.id,
        }));

        return newWorkspace;
      },
      deleteWorkspace: (workspaceId: string) => {
        const state = get();

        if (state.workspaces.length <= 1) {
          return;
        }

        const remainingWorkspaces = state.workspaces.filter(
          (workspace) => workspace.id !== workspaceId
        );

        if (remainingWorkspaces.length === state.workspaces.length) {
          return;
        }

        const isDeletingActive = state.activeWorkspaceId === workspaceId;
        const nextActiveWorkspaceId = isDeletingActive
          ? (remainingWorkspaces[0]?.id ?? DEFAULT_WORKSPACE_ID)
          : state.activeWorkspaceId;

        set({
          workspaces: remainingWorkspaces,
          activeWorkspaceId: nextActiveWorkspaceId,
        });
      },
      switchWorkspace: (workspaceId: string) => {
        const exists = get().workspaces.some(
          (workspace) => workspace.id === workspaceId
        );

        if (!exists) {
          return;
        }

        set({ activeWorkspaceId: workspaceId });
      },
      renameWorkspace: (workspaceId: string, name: string) => {
        const trimmedName = name.trim();
        if (!trimmedName) {
          return;
        }

        set((state) => ({
          workspaces: state.workspaces.map((workspace) =>
            workspace.id === workspaceId
              ? { ...workspace, name: trimmedName }
              : workspace
          ),
        }));
      },
      upsertDocument: (
        documentId: string,
        payload: Partial<Omit<WorkspaceDocument, "id">>
      ) => {
        const activeWorkspaceId = get().activeWorkspaceId;

        if (!activeWorkspaceId) {
          return;
        }

        const timestamp = payload.updatedAt ?? new Date().toISOString();

        set((state) => ({
          workspaces: state.workspaces.map((workspace) => {
            if (workspace.id !== activeWorkspaceId) {
              return workspace;
            }

            const existingDocument = workspace.documents[documentId];

            const updatedDocument: WorkspaceDocument = {
              id: documentId,
              title:
                payload.title ?? existingDocument?.title ?? "Untitled Document",
              content: payload.content ?? existingDocument?.content ?? "",
              updatedAt: timestamp,
            };

            return {
              ...workspace,
              documents: {
                ...workspace.documents,
                [documentId]: updatedDocument,
              },
            };
          }),
        }));
      },
      getWorkspaceById: (workspaceId: string) =>
        get().workspaces.find((workspace) => workspace.id === workspaceId),
      getActiveWorkspace: () =>
        get().workspaces.find(
          (workspace) => workspace.id === get().activeWorkspaceId
        ),
    }),
    {
      name: "workspace-storage",
      version: 1,
    }
  )
);
