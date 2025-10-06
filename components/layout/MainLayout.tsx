"use client";

import { Sidebar } from "./Sidebar";
import { MainContent } from "./MainContent";
import { RightSidebar } from "./RightSidebar";
import { WorkspaceProvider } from "@/hooks/useWorkspace";

export function MainLayout() {
  return (
    <WorkspaceProvider>
      <div className="max-h-screen bg-gray-950 flex">
        <Sidebar />
        <MainContent />
        <RightSidebar />
      </div>
    </WorkspaceProvider>
  );
}
