import { redirect } from "next/navigation";

export default function PlaybackSettingsRedirect() {
  redirect("/settings#playback");
}
