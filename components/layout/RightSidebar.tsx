"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import {
  Clock,
  AlertCircle,
  User,
  Tag,
  Link,
  Workflow,
  Box,
  Send,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { Toaster, toast } from "sonner";

type EmailField = "email" | "subject" | "message";

export function RightSidebar() {
  const [formData, setFormData] = useState({
    email: "",
    subject: "",
    message: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange =
    (field: EmailField) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setFormData((prev) => ({
        ...prev,
        [field]: event.target.value,
      }));
    };

  const resetForm = () =>
    setFormData({
      email: "",
      subject: "",
      message: "",
    });

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!formData.email || !formData.subject || !formData.message) {
      toast.error("Please fill in every field before sending.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(formData.email)) {
      toast.error("Enter a valid recipient email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/send-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          to: formData.email,
          subject: formData.subject,
          message: formData.message,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.error ?? "Unable to send email right now.");
      }

      toast.success("Email sent successfully.");
      resetForm();
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while sending the email."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Toaster richColors position="top-right" />
      <div className="w-80 bg-white dark:bg-[#101113] border-l border-gray-200 dark:border-gray-800 p-6 hidden sm:block">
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
                <span className="text-sm text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hidden sm:block">
                  Social Media
                </span>
              </div>
            </Button>
          </div>

          <Separator className="bg-gray-800 dark:bg-gray-700" />

          {/* Email composer */}
          <div className="space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4 shadow-sm dark:border-gray-800 dark:bg-[#0d0f12]">
            <div className="space-y-1">
              <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-100">
                Send update email
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                Notify collaborators with the latest status in a single click.
              </p>
            </div>

            <form className="space-y-3" onSubmit={handleSubmit}>
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
                >
                  Recipient
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="teammate@linear.app"
                  value={formData.email}
                  onChange={handleChange("email")}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 transition focus:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400/40 dark:border-gray-800 dark:bg-[#101113] dark:text-gray-200 dark:focus:border-gray-600 dark:focus:ring-gray-700/60"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="subject"
                  className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
                >
                  Subject
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  placeholder="Status update: Social Media sprint"
                  value={formData.subject}
                  onChange={handleChange("subject")}
                  className="w-full rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm text-gray-700 transition focus:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-400/40 dark:border-gray-800 dark:bg-[#101113] dark:text-gray-200 dark:focus:border-gray-600 dark:focus:ring-gray-700/60"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="message"
                  className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
                >
                  Message
                </label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="Hey team, here is the latest progress on the Social Media sprint..."
                  value={formData.message}
                  onChange={handleChange("message")}
                  className="min-h-[120px] resize-y border-gray-200 bg-white text-sm text-gray-700 dark:border-gray-800 dark:bg-[#101113] dark:text-gray-200"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full bg-gray-900 text-gray-100 hover:bg-gray-800 dark:bg-gray-200 dark:text-gray-900 dark:hover:bg-gray-100"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Sending
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <Send className="h-4 w-4" />
                    Send email
                  </span>
                )}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}
