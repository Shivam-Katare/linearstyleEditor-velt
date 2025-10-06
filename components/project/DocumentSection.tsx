"use client";

import { useState, useEffect } from "react";
import RichTextEditor from "@/components/editor/RichTextEditor";
import { Button } from "@/components/ui/button";
import { ExternalLink, Plus, Pencil } from "lucide-react";
import { useWorkspace } from "@/hooks/useWorkspace";

export function DocumentSection() {
  const {
    activeWorkspace,
    activeDocument,
    setActiveDocumentContent,
    setActiveDocumentTitle,
  } = useWorkspace();

  const [titleDraft, setTitleDraft] = useState(activeDocument.title);

  useEffect(() => {
    setTitleDraft(activeDocument.title);
  }, [activeDocument.title]);

  const handleTitleBlur = () => {
    if (!titleDraft.trim()) {
      setTitleDraft(activeDocument.title);
      return;
    }

    if (titleDraft.trim() !== activeDocument.title) {
      setActiveDocumentTitle(titleDraft.trim());
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="space-y-8">
          <h1 className="text-2xl font-semibold text-black/80 dark:text-gray-100">
            {activeWorkspace.name}
          </h1>
          <p className="text-gray-400 mt-1">
            Manage documents and collaborate within this workspace.
          </p>
        </div>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <input
              value={titleDraft}
              onChange={(event) => setTitleDraft(event.target.value)}
              onBlur={handleTitleBlur}
              className="w-full rounded-lg border border-transparent bg-transparent text-xl font-semibold text-black/80 focus:border-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-100 dark:focus:border-gray-700 dark:focus:ring-gray-700 sm:text-2xl"
            />
            <Pencil className="h-4 w-4 text-gray-400" />
          </div>
          <span className="text-xs uppercase tracking-wide text-gray-400 dark:text-gray-500">
            Updated on {new Date(activeDocument.updatedAt).toLocaleString()}
          </span>
        </div>

        {/* Reference Link Placeholder */}
        <div className="bg-white dark:bg-[#101113] border border-gray-200 dark:border-gray-800 rounded-lg p-4 mt-6">
          <div className="flex items-center gap-2 mb-2">
            <ExternalLink className="w-4 h-4 text-gray-400" />
            <span className="text-sm text-gray-400">
              Reference links are unique per workspace.
            </span>
          </div>
          <div className="text-sm text-blue-500 dark:text-blue-400 break-all">
            https://taskflow.example/workspaces/{activeWorkspace.id}
          </div>
        </div>

        {/* Rich Text Editor */}
        <RichTextEditor
          key={activeWorkspace.id}
          content={activeDocument.content}
          onUpdate={setActiveDocumentContent}
        />
      </div>

      <Button
        variant="ghost"
        className="gap-2 text-gray-400 hover:text-gray-200"
      >
        <Plus className="w-4 h-4" />
        Add sub-issues
      </Button>
    </div>
  );
}
