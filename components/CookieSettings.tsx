"use client";

import Modal from "./Modal";

export default function CookieSettings({ onClose }: { onClose: () => void }) {
  return (
    <Modal title="Cookies and browser storage" onClose={onClose}>
      <div className="space-y-5 text-sm leading-6 text-white/75">
        <section>
          <h3 className="font-bold text-white">Essential cookies</h3>
          <p className="mt-1">
            The Scooobi backend uses a session cookie for sign-in and a CSRF cookie to protect account actions.
            Blocking them can prevent sign-in or protected features from working.
          </p>
        </section>
        <section>
          <h3 className="font-bold text-white">Browser storage</h3>
          <p className="mt-1">
            Some settings and local app state are saved in your browser. Creator audio, video, and image files
            associated with local studio drafts may remain in IndexedDB until removed or browser site data is
            cleared. This local storage is separate from your account and synced information on Scooobi's servers.
          </p>
        </section>
        <section>
          <h3 className="font-bold text-white">Optional tracking</h3>
          <p className="mt-1">
            The current app does not configure optional advertising or third-party analytics cookies. Scooobi does
            record first-party plays, searches, and release metrics to provide service features; those records are
            not advertising cookies.
          </p>
        </section>
        <p>
          You can clear cookies and browser storage in your browser settings. This may sign you out or remove local
          settings. Read the full{" "}
          <a href="/legal#Cookies" onClick={onClose} className="font-semibold text-white underline underline-offset-4">
            Cookies policy
          </a>
          .
        </p>
      </div>
      <div className="mt-6 flex justify-end">
        <button onClick={onClose} className="min-h-11 rounded-full bg-white px-6 font-bold text-black hover:bg-white/90">
          Close
        </button>
      </div>
    </Modal>
  );
}
