"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

type WorkspaceModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  footer?: ReactNode;
  widthClassName?: string;
};

export function WorkspaceModal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  widthClassName = "sm:max-w-lg",
}: WorkspaceModalProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleKeydown);

    return () => {
      window.removeEventListener("keydown", handleKeydown);
    };
  }, [open, onClose]);

  const modal = useMemo(() => {
    if (!open) {
      return null;
    }

    return (
      <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/40 backdrop-blur-sm sm:items-center">
        <div
          className={`w-full rounded-t-2xl bg-white shadow-xl transition-all dark:bg-[#101113] sm:rounded-2xl ${widthClassName}`}
        >
          <header className="flex items-start justify-between gap-4 border-b border-gray-200 px-6 py-5 dark:border-gray-800">
            <div className="space-y-1">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
                {title}
              </h2>
              {description ? (
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {description}
                </p>
              ) : null}
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </header>

          <div className="max-h-[70vh] overflow-y-auto px-6 py-5">
            {children}
          </div>

          {footer ? (
            <footer className="border-t border-gray-200 px-6 py-4 dark:border-gray-800">
              {footer}
            </footer>
          ) : null}
        </div>
      </div>
    );
  }, [children, description, footer, onClose, open, title, widthClassName]);

  if (!isMounted) {
    return null;
  }

  return createPortal(modal, document.body);
}

export default WorkspaceModal;
