"use client";

import {
  Clock,
  AlertCircle,
  User,
  Tag,
  FolderOpen,
  Link,
  Workflow,
  Box,
  Mail,
  Send,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";

export function RightSidebar() {
  const [isEmailFormOpen, setIsEmailFormOpen] = useState(false);
  const [emailData, setEmailData] = useState({
    to: "",
    subject: "",
    message: "",
  });
  const [isSending, setIsSending] = useState(false);

  const handleSendEmail = async () => {
    if (!emailData.to || !emailData.subject || !emailData.message) {
      toast.error("Please fill in all fields");
      return;
    }

    setIsSending(true);
    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(emailData),
      });

      const data = await response.json();

      if (response.ok) {
        toast.success("Email sent successfully!");
        setEmailData({ to: "", subject: "", message: "" });
        setIsEmailFormOpen(false);
      } else {
        toast.error(data.error || "Failed to send email");
      }
    } catch (error) {
      toast.error("An error occurred while sending the email");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="w-80 bg-white dark:bg-[#101113] border-l border-gray-200 dark:border-gray-800 p-6 hidden sm:block overflow-y-auto">
      <div className="w-full flex justify-between items-start gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200">
        <p>Properties</p>
        <div className="flex justify-start items-start gap-2 mb-4">
          <Link className="w-4 h-4" />
          <Workflow className="w-4 h-4" />
        </div>
      </div>
      <div className="space-y-6">
        {/* Status */}
        <div>
          <Button
            variant="ghost"
            className="w-full text-gray-600 justify-start dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <div className="flex items-start justify-start gap-2">
              <Clock className="w-4 h-4 text-orange-400" />
              <p>In Progress</p>
            </div>
          </Button>

          <Button
            variant="ghost"
            className="w-full text-gray-600 justify-start dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <div className="flex items-start justify-start gap-2">
              <AlertCircle className="w-4 h-4" />
              <span className="hidden sm:block">Set priority</span>
            </div>
          </Button>

          <Button
            variant="ghost"
            className="w-full text-gray-600 justify-start dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <div className="flex items-start justify-start gap-2">
              <User className="w-4 h-4" />
              <span className="hidden sm:block">Assign</span>
            </div>
          </Button>
        </div>

        <Separator className="bg-gray-800 dark:bg-gray-700" />

        {/* Labels */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 hidden sm:block">
            Labels
          </h3>
          <Button
            variant="ghost"
            className="w-full text-gray-600 justify-start dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <div className="flex items-start justify-start gap-2">
              <Tag className="w-4 h-4" />
              <span className="hidden sm:block">Add label</span>
            </div>
          </Button>
        </div>

        <Separator className="bg-gray-800 dark:bg-gray-700" />

        {/* Project */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 hidden sm:block">
            Project
          </h3>
          <Button
            variant="ghost"
            className="w-full text-gray-600 justify-start dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
          >
            <div className="flex items-start justify-start gap-2">
              <Box className="w-4 h-4" />
              <span className="text-sm  text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200  hidden sm:block">
                Social Media
              </span>
            </div>
          </Button>
        </div>

        <Separator className="bg-gray-800 dark:bg-gray-700" />

        {/* Email Section */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-gray-600 dark:text-gray-300 hidden sm:block">
            Send Email
          </h3>

          {!isEmailFormOpen ? (
            <Button
              variant="ghost"
              className="w-full text-gray-600 justify-start dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700"
              onClick={() => setIsEmailFormOpen(true)}
            >
              <div className="flex items-start justify-start gap-2">
                <Mail className="w-4 h-4" />
                <span className="hidden sm:block">Compose email</span>
              </div>
            </Button>
          ) : (
            <div className="space-y-3">
              <Input
                type="email"
                placeholder="Recipient email"
                value={emailData.to}
                onChange={(e) =>
                  setEmailData({ ...emailData, to: e.target.value })
                }
                className="bg-white dark:bg-[#1a1b1e] border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100"
              />
              <Input
                type="text"
                placeholder="Subject"
                value={emailData.subject}
                onChange={(e) =>
                  setEmailData({ ...emailData, subject: e.target.value })
                }
                className="bg-white dark:bg-[#1a1b1e] border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100"
              />
              <Textarea
                placeholder="Message"
                value={emailData.message}
                onChange={(e) =>
                  setEmailData({ ...emailData, message: e.target.value })
                }
                className="bg-white dark:bg-[#1a1b1e] border-gray-300 dark:border-gray-700 text-gray-900 dark:text-gray-100 min-h-[120px]"
              />
              <div className="flex gap-2">
                <Button
                  onClick={handleSendEmail}
                  disabled={isSending}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                >
                  <Send className="w-4 h-4 mr-2" />
                  {isSending ? "Sending..." : "Send"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => {
                    setIsEmailFormOpen(false);
                    setEmailData({ to: "", subject: "", message: "" });
                  }}
                  className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
