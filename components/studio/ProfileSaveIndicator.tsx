"use client";

import { useStudioProfileSaveStatus } from "@/store/studio";

export default function ProfileSaveIndicator({ className = "" }: { className?: string }) {
  const status = useStudioProfileSaveStatus((state) => state.status);
  if (status.state === "idle") return null;

  const message = status.state === "saving"
    ? "Saving profile changes…"
    : status.state === "saved"
      ? "Profile changes saved."
      : `Profile changes could not be saved: ${status.message}`;

  return (
    <p
      role={status.state === "error" ? "alert" : "status"}
      aria-live="polite"
      className={`text-sm ${status.state === "error" ? "text-red-300" : "text-muted"} ${className}`}
    >
      {message}
    </p>
  );
}
