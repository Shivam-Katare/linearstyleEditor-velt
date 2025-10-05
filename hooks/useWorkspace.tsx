"use client";

import { useWorkspaceStore } from "@/lib/store/workspaceStore";
import { useCallback, useEffect } from "react";
import { toast } from "sonner";

export const useWorkspace = () => {
  const {
    workspaces,
    currentWorkspaceId,
    createWorkspace,
    deleteWorkspace,
    switchWorkspace,
    updateWorkspaceName,
    getCurrentWorkspace,
    getWorkspaceById,
    updateEditorContent,
  } = useWorkspaceStore();

  const currentWorkspace = getCurrentWorkspace();

  // Initialize workspace if none exists
  useEffect(() => {
    if (workspaces.length === 0) {
      createWorkspace("Default Workspace");
    }
  }, [workspaces.length, createWorkspace]);

  const handleCreateWorkspace = useCallback(
    (name: string) => {
      if (!name.trim()) {
        toast.error("Workspace name cannot be empty");
        return;
      }

      createWorkspace(name.trim());
      toast.success(`Workspace "${name}" created successfully`);
    },
    [createWorkspace]
  );

  const handleDeleteWorkspace = useCallback(
    (id: string) => {
      const workspace = getWorkspaceById(id);

      if (workspaces.length === 1) {
        toast.error("Cannot delete the last workspace");
        return;
      }

      if (workspace) {
        deleteWorkspace(id);
        toast.success(`Workspace "${workspace.name}" deleted`);
      }
    },
    [deleteWorkspace, getWorkspaceById, workspaces.length]
  );

  const handleSwitchWorkspace = useCallback(
    (id: string) => {
      const workspace = getWorkspaceById(id);

      if (workspace) {
        switchWorkspace(id);
        toast.success(`Switched to "${workspace.name}"`);
      }
    },
    [switchWorkspace, getWorkspaceById]
  );

  const handleUpdateWorkspaceName = useCallback(
    (id: string, name: string) => {
      if (!name.trim()) {
        toast.error("Workspace name cannot be empty");
        return;
      }

      updateWorkspaceName(id, name.trim());
      toast.success("Workspace name updated");
    },
    [updateWorkspaceName]
  );

  const handleUpdateEditorContent = useCallback(
    (content: string) => {
      if (currentWorkspace) {
        updateEditorContent(currentWorkspace.id, content);
      }
    },
    [currentWorkspace, updateEditorContent]
  );

  return {
    workspaces,
    currentWorkspace,
    currentWorkspaceId,
    createWorkspace: handleCreateWorkspace,
    deleteWorkspace: handleDeleteWorkspace,
    switchWorkspace: handleSwitchWorkspace,
    updateWorkspaceName: handleUpdateWorkspaceName,
    updateEditorContent: handleUpdateEditorContent,
    getWorkspaceById,
  };
};
