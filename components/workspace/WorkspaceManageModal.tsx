"use client";

import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { InputHTMLAttributes } from "react";
import { Trash2, Check } from "lucide-react";
import WorkspaceModal from "./WorkspaceModal";
import { useWorkspace } from "@/hooks/useWorkspace";

type WorkspaceManageModalProps = {
  open: boolean;
  onClose: () => void;
};

type DraftNameMap = Record<string, string>;

const formatDate = (iso: string) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(iso));

export function WorkspaceManageModal({
  open,
  onClose,
}: WorkspaceManageModalProps) {
  const {
    orderedWorkspaces,
    activeWorkspace,
    renameWorkspace,
    deleteWorkspace,
    switchWorkspace,
  } = useWorkspace();

  const [draftNames, setDraftNames] = useState<DraftNameMap>({});
  const [pendingRename, setPendingRename] = useState<string | null>(null);

  useEffect(() => {
    setDraftNames(
      orderedWorkspaces.reduce<DraftNameMap>((map, workspace) => {
        map[workspace.id] = workspace.name;
        return map;
      }, {})
    );
  }, [orderedWorkspaces]);

  const hasSingleWorkspace = orderedWorkspaces.length <= 1;

  const handleNameChange: InputHTMLAttributes<HTMLInputElement>["onChange"] =
    (event) => {
      const { name, value } = event.target;
      setDraftNames((previous) => ({
        ...previous,
        [name]: value,
      }));
    };

  const commitRename = (workspaceId: string) => {
    const workspace = orderedWorkspaces.find(
      (item) => item.id === workspaceId
    );
    if (!workspace) return;

    const nextName = draftNames[workspaceId]?.trim();

    if (!nextName) {
      setDraftNames((previous) => ({
        ...previous,
        [workspaceId]: workspace.name,
      }));
      return;
    }

    if (nextName !== workspace.name) {
      renameWorkspace(workspaceId, nextName);
    }
  };

  const handleNameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitRename(event.currentTarget.name);
      setPendingRename(null);
      event.currentTarget.blur();
    }

    if (event.key === "Escape") {
      event.preventDefault();
      const workspace = orderedWorkspaces.find(
        (item) => item.id === event.currentTarget.name
      );
      if (workspace) {
        setDraftNames((previous) => ({
          ...previous,
          [workspace.id]: workspace.name,
        }));
      }
      setPendingRename(null);
      event.currentTarget.blur();
    }
  };

  const handleDelete = (workspaceId: string) => {
    if (hasSingleWorkspace) return;

    const workspace = orderedWorkspaces.find(
      (item) => item.id === workspaceId
    );

    if (!workspace) return;

    const confirmed = window.confirm(
      `Delete workspace “${workspace.name}”? This action cannot be undone.`
    );

    if (!confirmed) return;

    deleteWorkspace(workspaceId);
  };

  const footer = useMemo(
    () => (
      <div className="flex items-center justify-end gap-2">
        <Button
          variant="ghost"
          className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
          onClick={onClose}
        >
          Close
        </Button>
      </div>
    ),
    [onClose]
  );

  return (
    <WorkspaceModal
      open={open}
      onClose={() => {
        setPendingRename(null);
        onClose();
      }}
      title="Manage workspaces"
      description="Rename, switch, or delete workspaces that you no longer need."
      widthClassName="sm:max-w-2xl"
      footer={footer}
    >
      <div className="space-y-4">
        {orderedWorkspaces.map((workspace) => {
          const draftName = draftNames[workspace.id] ?? workspace.name;
          const isActive = workspace.id === activeWorkspace.id;

          return (
            <div
              key={workspace.id}
              className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 transition hover:border-gray-300 dark:border-gray-800 dark:bg-[#0d0f12] dark:hover:border-gray-700 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex flex-1 flex-col gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    name={workspace.id}
                    value={draftName}
                    onChange={handleNameChange}
                    onBlur={() => commitRename(workspace.id)}
                    onFocus={() => setPendingRename(workspace.id)}
                    onKeyDown={handleNameKeyDown}
                    className="w-full rounded-lg border border-transparent bg-transparent text-base font-medium text-gray-900 focus:border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-100 dark:focus:border-gray-600 dark:focus:ring-gray-700 sm:text-lg"
                  />
                  {isActive ? (
                    <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-500/20 dark:text-blue-200">
                      Current
                    </Badge>
                  ) : null}
                </div>

                <div className="text-sm text-gray-500 dark:text-gray-400">
                  Created {formatDate(workspace.createdAt)}
                </div>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-center">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex items-center gap-1 text-gray-600 hover:text-gray-900 dark:border-gray-700 dark:text-gray-300 dark:hover:text-gray-100"
                  onClick={() => {
                    commitRename(workspace.id);
                    setPendingRename(null);
                  }}
                  disabled={pendingRename !== workspace.id}
                >
                  <Check className="h-4 w-4" />
                  Save
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-100"
                  onClick={() => switchWorkspace(workspace.id)}
                  disabled={isActive}
                >
                  Switch
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300"
                  onClick={() => handleDelete(workspace.id)}
                  disabled={hasSingleWorkspace}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          );
        })}

        {hasSingleWorkspace ? (
          <p className="rounded-lg border border-yellow-200 bg-yellow-50 px-4 py-3 text-sm text-yellow-700 dark:border-yellow-500/40 dark:bg-yellow-500/10 dark:text-yellow-200">
            You must keep at least one workspace. Create another workspace before deleting the current one.
          </p>
        ) : null}
      </div>
    </WorkspaceModal>
  );
}

export default WorkspaceManageModal;