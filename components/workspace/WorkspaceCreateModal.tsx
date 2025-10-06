"use client";

import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/hooks/useWorkspace";
import WorkspaceModal from "./WorkspaceModal";

type WorkspaceCreateModalProps = {
  open: boolean;
  onClose: () => void;
};

export function WorkspaceCreateModal({
  open,
  onClose,
}: WorkspaceCreateModalProps) {
  const { createWorkspace } = useWorkspace();
  const [name, setName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!name.trim()) {
      return;
    }

    try {
      setIsSubmitting(true);
      createWorkspace(name.trim());
      setName("");
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <WorkspaceModal
      open={open}
      onClose={() => {
        if (isSubmitting) return;
        setName("");
        onClose();
      }}
      title="Create a new workspace"
      description="Organize a separate set of documents and context for your project."
      footer={
        <div className="flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="ghost"
            className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
            onClick={() => {
              if (isSubmitting) return;
              setName("");
              onClose();
            }}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-gray-900 text-white hover:bg-gray-800 dark:bg-gray-100 dark:text-gray-900 dark:hover:bg-gray-200"
            form="create-workspace-form"
            disabled={isSubmitting || !name.trim()}
          >
            {isSubmitting ? "Creating..." : "Create workspace"}
          </Button>
        </div>
      }
    >
      <form
        id="create-workspace-form"
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="workspace-name"
            className="text-sm font-medium text-gray-700 dark:text-gray-300"
          >
            Workspace name
          </label>
          <input
            id="workspace-name"
            name="workspace-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Growth Campaign"
            className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 transition focus:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400/40 dark:border-gray-800 dark:bg-[#0d0f12] dark:text-gray-200 dark:focus:border-gray-600 dark:focus:ring-gray-700/60"
            autoFocus
          />
        </div>
      </form>
    </WorkspaceModal>
  );
}

export default WorkspaceCreateModal;