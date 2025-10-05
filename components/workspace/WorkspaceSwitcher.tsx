"use client";

import { useState } from "react";
import { ChevronDown, Plus, Settings } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useWorkspace } from "@/hooks/useWorkspace";
import { WorkspaceModal } from "./WorkspaceModal";
import useTheme from "@/hooks/useTheme";

export function WorkspaceSwitcher() {
  const { workspaces, currentWorkspace, switchWorkspace } = useWorkspace();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "manage">("create");
  const { theme } = useTheme();

  const handleOpenCreateModal = () => {
    setModalMode("create");
    setIsModalOpen(true);
  };

  const handleOpenManageModal = () => {
    setModalMode("manage");
    setIsModalOpen(true);
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={`flex items-center gap-2 h-8 px-3 ${
              theme === "dark"
                ? "text-gray-300 hover:text-white hover:bg-gray-700"
                : "text-gray-700 hover:text-gray-900 hover:bg-gray-200"
            }`}
          >
            <span className="font-medium truncate max-w-[150px]">
              {currentWorkspace?.name || "Select Workspace"}
            </span>
            <ChevronDown className="w-4 h-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className={`w-64 ${
            theme === "dark"
              ? "bg-[#121212] border-white/30 text-gray-300"
              : "bg-white border-gray-300 text-gray-700"
          }`}
        >
          <DropdownMenuLabel className="text-xs text-gray-500 dark:text-gray-400">
            Workspaces
          </DropdownMenuLabel>
          <DropdownMenuSeparator className="dark:bg-white/40" />

          {workspaces.map((workspace) => (
            <DropdownMenuItem
              key={workspace.id}
              onClick={() => switchWorkspace(workspace.id)}
              className={`flex items-center justify-between cursor-pointer ${
                theme === "dark"
                  ? "hover:bg-gray-700 focus:bg-gray-700"
                  : "hover:bg-gray-100 focus:bg-gray-100"
              }`}
            >
              <span className="truncate">{workspace.name}</span>
              {currentWorkspace?.id === workspace.id && (
                <div className="w-2 h-2 bg-blue-600 rounded-full" />
              )}
            </DropdownMenuItem>
          ))}

          <DropdownMenuSeparator className="dark:bg-white/40" />

          <DropdownMenuItem
            onClick={handleOpenCreateModal}
            className={`flex items-center gap-2 cursor-pointer ${
              theme === "dark"
                ? "text-blue-400 hover:bg-gray-700 focus:bg-gray-700"
                : "text-blue-600 hover:bg-gray-100 focus:bg-gray-100"
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>New Workspace</span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={handleOpenManageModal}
            className={`flex items-center gap-2 cursor-pointer ${
              theme === "dark"
                ? "hover:bg-gray-700 focus:bg-gray-700"
                : "hover:bg-gray-100 focus:bg-gray-100"
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Manage Workspaces</span>
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <WorkspaceModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        mode={modalMode}
      />
    </>
  );
}
