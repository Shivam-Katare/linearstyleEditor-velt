"use client";

import { useState, useEffect } from "react";
import { X, Trash2, Edit2, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useWorkspace } from "@/hooks/useWorkspace";
import useTheme from "@/hooks/useTheme";

interface WorkspaceModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode: "create" | "manage";
}

export function WorkspaceModal({ isOpen, onClose, mode }: WorkspaceModalProps) {
  const {
    workspaces,
    currentWorkspace,
    createWorkspace,
    deleteWorkspace,
    updateWorkspaceName,
  } = useWorkspace();
  const { theme } = useTheme();

  const [newWorkspaceName, setNewWorkspaceName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");

  useEffect(() => {
    if (!isOpen) {
      setNewWorkspaceName("");
      setEditingId(null);
      setEditingName("");
    }
  }, [isOpen]);

  const handleCreate = () => {
    if (newWorkspaceName.trim()) {
      createWorkspace(newWorkspaceName);
      setNewWorkspaceName("");
      onClose();
    }
  };

  const handleDelete = (id: string) => {
    if (workspaces.length > 1) {
      deleteWorkspace(id);
    }
  };

  const handleStartEdit = (id: string, name: string) => {
    setEditingId(id);
    setEditingName(name);
  };

  const handleSaveEdit = () => {
    if (editingId && editingName.trim()) {
      updateWorkspaceName(editingId, editingName);
      setEditingId(null);
      setEditingName("");
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingName("");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div
        className={`relative w-full max-w-md rounded-lg shadow-lg ${
          theme === "dark"
            ? "bg-[#121212] text-gray-100"
            : "bg-white text-gray-900"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-700 dark:border-gray-700">
          <h2 className="text-xl font-semibold">
            {mode === "create" ? "Create New Workspace" : "Manage Workspaces"}
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className={`${
              theme === "dark"
                ? "text-gray-400 hover:text-white"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            <X className="w-5 h-5" />
          </Button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
          {mode === "create" ? (
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="workspace-name"
                  className={`block text-sm font-medium mb-2 ${
                    theme === "dark" ? "text-gray-300" : "text-gray-700"
                  }`}
                >
                  Workspace Name
                </label>
                <Input
                  id="workspace-name"
                  type="text"
                  placeholder="Enter workspace name"
                  value={newWorkspaceName}
                  onChange={(e) => setNewWorkspaceName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      handleCreate();
                    }
                  }}
                  className={`${
                    theme === "dark"
                      ? "bg-[#1a1b1e] border-gray-700 text-gray-100"
                      : "bg-white border-gray-300 text-gray-900"
                  }`}
                  autoFocus
                />
              </div>
              <Button
                onClick={handleCreate}
                disabled={!newWorkspaceName.trim()}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              >
                Create Workspace
              </Button>
            </div>
          ) : (
            <div className="space-y-2">
              {workspaces.map((workspace) => (
                <div
                  key={workspace.id}
                  className={`flex items-center justify-between p-3 rounded-lg border ${
                    currentWorkspace?.id === workspace.id
                      ? theme === "dark"
                        ? "border-blue-500 bg-blue-500/10"
                        : "border-blue-500 bg-blue-50"
                      : theme === "dark"
                        ? "border-gray-700 hover:bg-gray-800"
                        : "border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  {editingId === workspace.id ? (
                    <div className="flex items-center gap-2 flex-1">
                      <Input
                        type="text"
                        value={editingName}
                        onChange={(e) => setEditingName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            handleSaveEdit();
                          } else if (e.key === "Escape") {
                            handleCancelEdit();
                          }
                        }}
                        className={`flex-1 h-8 ${
                          theme === "dark"
                            ? "bg-[#1a1b1e] border-gray-700 text-gray-100"
                            : "bg-white border-gray-300 text-gray-900"
                        }`}
                        autoFocus
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleSaveEdit}
                        className="h-8 w-8 p-0 text-green-500 hover:text-green-600"
                      >
                        <Check className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCancelEdit}
                        className="h-8 w-8 p-0 text-gray-500 hover:text-gray-600"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-2 flex-1">
                        <span className="font-medium truncate">
                          {workspace.name}
                        </span>
                        {currentWorkspace?.id === workspace.id && (
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              theme === "dark"
                                ? "bg-blue-500/20 text-blue-400"
                                : "bg-blue-100 text-blue-600"
                            }`}
                          >
                            Current
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() =>
                            handleStartEdit(workspace.id, workspace.name)
                          }
                          className={`h-8 w-8 p-0 ${
                            theme === "dark"
                              ? "text-gray-400 hover:text-white"
                              : "text-gray-600 hover:text-gray-900"
                          }`}
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDelete(workspace.id)}
                          disabled={workspaces.length === 1}
                          className={`h-8 w-8 p-0 ${
                            workspaces.length === 1
                              ? "opacity-50 cursor-not-allowed"
                              : theme === "dark"
                                ? "text-red-400 hover:text-red-300"
                                : "text-red-600 hover:text-red-700"
                          }`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        {mode === "manage" && (
          <div className="flex justify-end p-6 border-t border-gray-700 dark:border-gray-700">
            <Button
              onClick={onClose}
              variant="outline"
              className={`${
                theme === "dark"
                  ? "border-gray-700 text-gray-300 hover:bg-gray-800"
                  : "border-gray-300 text-gray-700 hover:bg-gray-100"
              }`}
            >
              Close
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
