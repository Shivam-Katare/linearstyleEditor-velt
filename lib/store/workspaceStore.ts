import { create } from "zustand";
import { persist } from "zustand/middleware";

export type Document = {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
};

export type Workspace = {
  id: string;
  name: string;
  createdAt: string;
  documents: Document[];
  editorContent?: string;
};

export interface WorkspaceStore {
  workspaces: Workspace[];
  currentWorkspaceId: string | null;

  // Workspace actions
  createWorkspace: (name: string) => void;
  deleteWorkspace: (id: string) => void;
  switchWorkspace: (id: string) => void;
  updateWorkspaceName: (id: string, name: string) => void;

  // Document actions
  addDocument: (
    workspaceId: string,
    document: Omit<Document, "id" | "createdAt" | "updatedAt">
  ) => void;
  updateDocument: (
    workspaceId: string,
    documentId: string,
    updates: Partial<Document>
  ) => void;
  deleteDocument: (workspaceId: string, documentId: string) => void;

  // Editor content
  updateEditorContent: (workspaceId: string, content: string) => void;

  // Getters
  getCurrentWorkspace: () => Workspace | null;
  getWorkspaceById: (id: string) => Workspace | null;
}

const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

const createDefaultWorkspace = (): Workspace => ({
  id: generateId(),
  name: "Default Workspace",
  createdAt: new Date().toISOString(),
  documents: [],
  editorContent: `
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
      <p>You're receiving this email because you signed up on our website.</p>
      <p>Unsubscribe at any time by clicking <a href="#">here</a>.</p>
      <br>
      <p>Cheers,<br>The Team</p>
    </div>
  `,
});

export const useWorkspaceStore = create<WorkspaceStore>()(
  persist(
    (set, get) => ({
      workspaces: [createDefaultWorkspace()],
      currentWorkspaceId: null,

      createWorkspace: (name: string) => {
        const newWorkspace: Workspace = {
          id: generateId(),
          name,
          createdAt: new Date().toISOString(),
          documents: [],
          editorContent: "",
        };

        set((state) => ({
          workspaces: [...state.workspaces, newWorkspace],
          currentWorkspaceId: newWorkspace.id,
        }));
      },

      deleteWorkspace: (id: string) => {
        set((state) => {
          const filteredWorkspaces = state.workspaces.filter(
            (w) => w.id !== id
          );

          // If deleting current workspace, switch to first available
          const newCurrentId =
            state.currentWorkspaceId === id
              ? filteredWorkspaces[0]?.id || null
              : state.currentWorkspaceId;

          return {
            workspaces: filteredWorkspaces,
            currentWorkspaceId: newCurrentId,
          };
        });
      },

      switchWorkspace: (id: string) => {
        set({ currentWorkspaceId: id });
      },

      updateWorkspaceName: (id: string, name: string) => {
        set((state) => ({
          workspaces: state.workspaces.map((w) =>
            w.id === id ? { ...w, name } : w
          ),
        }));
      },

      addDocument: (workspaceId: string, document) => {
        const newDocument: Document = {
          ...document,
          id: generateId(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({
          workspaces: state.workspaces.map((w) =>
            w.id === workspaceId
              ? { ...w, documents: [...w.documents, newDocument] }
              : w
          ),
        }));
      },

      updateDocument: (workspaceId: string, documentId: string, updates) => {
        set((state) => ({
          workspaces: state.workspaces.map((w) =>
            w.id === workspaceId
              ? {
                  ...w,
                  documents: w.documents.map((d) =>
                    d.id === documentId
                      ? {
                          ...d,
                          ...updates,
                          updatedAt: new Date().toISOString(),
                        }
                      : d
                  ),
                }
              : w
          ),
        }));
      },

      deleteDocument: (workspaceId: string, documentId: string) => {
        set((state) => ({
          workspaces: state.workspaces.map((w) =>
            w.id === workspaceId
              ? {
                  ...w,
                  documents: w.documents.filter((d) => d.id !== documentId),
                }
              : w
          ),
        }));
      },

      updateEditorContent: (workspaceId: string, content: string) => {
        set((state) => ({
          workspaces: state.workspaces.map((w) =>
            w.id === workspaceId ? { ...w, editorContent: content } : w
          ),
        }));
      },

      getCurrentWorkspace: () => {
        const state = get();
        if (!state.currentWorkspaceId && state.workspaces.length > 0) {
          // Auto-select first workspace if none selected
          set({ currentWorkspaceId: state.workspaces[0].id });
          return state.workspaces[0];
        }
        return (
          state.workspaces.find((w) => w.id === state.currentWorkspaceId) ||
          null
        );
      },

      getWorkspaceById: (id: string) => {
        return get().workspaces.find((w) => w.id === id) || null;
      },
    }),
    {
      name: "workspace-storage",
    }
  )
);
