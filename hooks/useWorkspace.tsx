"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from "react";
import {
  DEFAULT_DOCUMENT_CONTENT,
  DEFAULT_DOCUMENT_ID,
  type Workspace,
  type WorkspaceDocument,
  useWorkspaceStore,
} from "@/lib/store/workspaceStore";

export type UseWorkspaceValue = {
  workspaces: Workspace[];
  orderedWorkspaces: Workspace[];
  activeWorkspace: Workspace;
  activeWorkspaceId: string;
  activeDocument: WorkspaceDocument;
  createWorkspace: (name?: string) => Workspace;
  deleteWorkspace: (workspaceId: string) => void;
  switchWorkspace: (workspaceId: string) => void;
  renameWorkspace: (workspaceId: string, name: string) => void;
  setActiveDocumentContent: (content: string) => void;
  setActiveDocumentTitle: (title: string) => void;
};

const WorkspaceContext = createContext<UseWorkspaceValue | null>(null);

const sortByCreatedAt = (first: Workspace, second: Workspace) =>
  new Date(first.createdAt).getTime() - new Date(second.createdAt).getTime();

const useWorkspaceState = (): UseWorkspaceValue => {
  // Select only primitive values and stable references from the store
  const workspaces = useWorkspaceStore((state) => state.workspaces);
  const activeWorkspaceId = useWorkspaceStore(
    (state) => state.activeWorkspaceId
  );
  const createWorkspaceFn = useWorkspaceStore((state) => state.createWorkspace);
  const deleteWorkspaceFn = useWorkspaceStore((state) => state.deleteWorkspace);
  const switchWorkspaceFn = useWorkspaceStore((state) => state.switchWorkspace);
  const renameWorkspaceFn = useWorkspaceStore((state) => state.renameWorkspace);
  const upsertDocumentFn = useWorkspaceStore((state) => state.upsertDocument);

  const orderedWorkspaces = useMemo(
    () => [...workspaces].sort(sortByCreatedAt),
    [workspaces]
  );

  const activeWorkspace = useMemo(() => {
    const workspace = workspaces.find((item) => item.id === activeWorkspaceId);

    if (!workspace) {
      // Return first workspace as fallback
      const fallback = orderedWorkspaces[0];
      if (!fallback) {
        throw new Error(
          "Workspace store is missing a default workspace instance."
        );
      }
      return fallback;
    }

    return workspace;
  }, [activeWorkspaceId, workspaces, orderedWorkspaces]);

  const activeDocument = useMemo(() => {
    const existing = activeWorkspace.documents[DEFAULT_DOCUMENT_ID];

    if (existing) {
      return existing;
    }

    return {
      id: DEFAULT_DOCUMENT_ID,
      title: "All Post Doc",
      content: DEFAULT_DOCUMENT_CONTENT,
      updatedAt: activeWorkspace.createdAt,
    };
  }, [activeWorkspace]);

  // Initialize workspace if needed - only runs once
  useEffect(() => {
    if (!activeWorkspaceId && orderedWorkspaces.length > 0) {
      switchWorkspaceFn(orderedWorkspaces[0].id);
    }
  }, []); // Empty deps - only run on mount

  // Ensure default document exists - only runs when workspace changes
  useEffect(() => {
    if (activeWorkspace && !activeWorkspace.documents[DEFAULT_DOCUMENT_ID]) {
      upsertDocumentFn(DEFAULT_DOCUMENT_ID, {
        title: "All Post Doc",
        content: DEFAULT_DOCUMENT_CONTENT,
        updatedAt: activeWorkspace.createdAt,
      });
    }
  }, [activeWorkspace.id]); // Only re-run when workspace ID changes

  const switchWorkspace = useCallback(
    (workspaceId: string) => {
      switchWorkspaceFn(workspaceId);
    },
    [switchWorkspaceFn]
  );

  const createWorkspace = useCallback(
    (name?: string) => createWorkspaceFn(name),
    [createWorkspaceFn]
  );

  const deleteWorkspace = useCallback(
    (workspaceId: string) => {
      deleteWorkspaceFn(workspaceId);
    },
    [deleteWorkspaceFn]
  );

  const renameWorkspace = useCallback(
    (workspaceId: string, name: string) => {
      renameWorkspaceFn(workspaceId, name);
    },
    [renameWorkspaceFn]
  );

  const setActiveDocumentContent = useCallback(
    (content: string) => {
      upsertDocumentFn(DEFAULT_DOCUMENT_ID, {
        content,
        updatedAt: new Date().toISOString(),
      });
    },
    [upsertDocumentFn]
  );

  const setActiveDocumentTitle = useCallback(
    (title: string) => {
      upsertDocumentFn(DEFAULT_DOCUMENT_ID, {
        title: title.trim(),
        updatedAt: new Date().toISOString(),
      });
    },
    [upsertDocumentFn]
  );

  // Memoize the return value to prevent context value from changing on every render
  return useMemo(
    () => ({
      workspaces,
      orderedWorkspaces,
      activeWorkspace,
      activeWorkspaceId: activeWorkspace.id,
      activeDocument,
      createWorkspace,
      deleteWorkspace,
      switchWorkspace,
      renameWorkspace,
      setActiveDocumentContent,
      setActiveDocumentTitle,
    }),
    [
      workspaces,
      orderedWorkspaces,
      activeWorkspace,
      activeDocument,
      createWorkspace,
      deleteWorkspace,
      switchWorkspace,
      renameWorkspace,
      setActiveDocumentContent,
      setActiveDocumentTitle,
    ]
  );
};

type WorkspaceProviderProps = {
  children: ReactNode;
};

export function WorkspaceProvider({ children }: WorkspaceProviderProps) {
  const value = useWorkspaceState();

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export const useWorkspace = (): UseWorkspaceValue => {
  const context = useContext(WorkspaceContext);

  if (!context) {
    throw new Error("useWorkspace must be used within a WorkspaceProvider.");
  }

  return context;
};
