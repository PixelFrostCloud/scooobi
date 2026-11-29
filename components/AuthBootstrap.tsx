"use client";
import { useEffect } from "react";
import { getAccountSnapshot, getCurrentUser } from "@/lib/api";
import { useAuth } from "@/store/auth";
import { useLibrary } from "@/store/library";
import { usePlayer } from "@/store/player";
import { DEFAULT_ACCOUNT_PREFERENCES, useSettings } from "@/store/settings";
import { useUI } from "@/store/ui";

export default function AuthBootstrap() {
  const setUser = useAuth((state) => state.setUser);
  const setReady = useAuth((state) => state.setReady);
  const user = useAuth((state) => state.user);
  const email = useAuth((state) => state.email);
  const ready = useAuth((state) => state.ready);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then(({ authenticated, user }) => {
        if (active) setUser(authenticated && user ? user.display_name : null, authenticated && user ? user.email : null);
      })
      .catch(() => {
        if (active) {
          setUser(null, null);
          useLibrary.getState().activateAccount(null);
          usePlayer.getState().set({ liked: [] });
        }
      })
      .finally(() => {
        if (active) setReady(true);
      });
    return () => { active = false; };
  }, [setReady, setUser]);

  useEffect(() => {
    if (!ready) return;
    useLibrary.getState().activateAccount(user ? (email ?? user).toLowerCase() : null);
    usePlayer.getState().set({ liked: [] });
    if (!user) {
      useLibrary.getState().setRemoteReady(true);
      useSettings.getState().setPreferences(DEFAULT_ACCOUNT_PREFERENCES);
      return;
    }
    useLibrary.getState().setRemoteReady(false);
    let active = true;
    void getAccountSnapshot()
      .then((account) => { if (active) useSettings.getState().setPreferences(account.preferences); })
      .catch((error) => { if (active) useUI.getState().notify(error instanceof Error ? error.message : "Could not sync your account settings."); });
    void useLibrary.getState().syncRemote()
      .then((library) => { if (active) usePlayer.getState().set({ liked: library.likedTrackIds }); })
      .catch((error) => { if (active) useUI.getState().notify(error instanceof Error ? error.message : "Could not sync Your Library."); })
      .finally(() => { if (active) useLibrary.getState().setRemoteReady(true); });
    return () => { active = false; };
  }, [email, ready, user]);

  return null;
}
