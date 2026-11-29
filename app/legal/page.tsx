"use client";

import { useEffect, useState } from "react";
import { useUI } from "@/store/ui";

type LegalKey = "Terms" | "Privacy" | "Cookies";
type LegalSection = { title: string; paragraphs?: string[]; items?: string[] };
type LegalDocument = { intro: string; sections: LegalSection[] };

const UPDATED = "21 November 2026";
const OPERATOR = "[INSERT REGISTERED LEGAL ENTITY NAME]";
const ADDRESS = "[INSERT REGISTERED BUSINESS ADDRESS, UGANDA]";
const PRIVACY_EMAIL = "cloud.pixelfrost@gmail.com";

const DOCS: Record<LegalKey, LegalDocument> = {
  Terms: {
    intro:
      "These Terms govern your access to and use of the Scooobi website, apps, music and video player, listener features, and Creator Studio (together, the Service). The Service is operated by " +
      OPERATOR +
      ", trading as Scooobi. By creating an account or using the Service, you agree to these Terms. If you do not agree, do not use the Service.",
    sections: [
      {
        title: "1. Who may use Scooobi",
        paragraphs: [
          "The Service is not intended for children under 13. If you are 13 or older but under the age of majority where you live, you may use it only with the permission and supervision of a parent or legal guardian. A higher minimum age required by local law applies.",
          "You must provide information that is accurate and keep your sign-in details secure. You are responsible for activity carried out through your account. Tell us promptly if you believe someone else has accessed it.",
        ],
      },
      {
        title: "2. The Service and your account",
        paragraphs: [
          "Scooobi lets listeners discover and play music and video, follow creators, save releases, build playlists, search the catalog, and use other features made available in the app. Features may change, be suspended, or be unavailable from time to time.",
          "You may update supported profile and preference information in your account. Some information and account actions are stored on Scooobi's servers; browser export or reset tools affect local browser data only.",
        ],
      },
      {
        title: "3. Listening, playlists, and public activity",
        paragraphs: [
          "You may use the Service for personal, lawful listening. Do not copy, record, redistribute, publicly perform, sell, or otherwise use catalog music or videos except where the Service or applicable law permits.",
          "Playlists and other information you choose to make public may be visible to other users and may be copied, shared, or indexed outside Scooobi. Check visibility settings before publishing.",
        ],
      },
      {
        title: "4. Creator Studio and uploaded material",
        paragraphs: [
          "Creators are responsible for their uploads, metadata, lyrics, artwork, video, samples, and other material. You must own or have permission to use every element you upload, and your use must not violate another person's rights or the law.",
          "You keep ownership of material you submit. You grant Scooobi a non-exclusive, worldwide, royalty-free licence to store, reproduce, encode, display, distribute, and make that material available as needed to operate, secure, promote, and improve the Service and the releases or profile you choose to publish. This licence ends when the material is removed, except for copies retained in backups or where continued use is required by law or to resolve a dispute.",
          "Creator profiles, artist names, biographies, releases, covers, credits, and other information marked public can be viewed by listeners. You must keep release and rights information accurate and respond to review or rights requests.",
          "Creator registration may require your country of origin, payout details, and a national identity document for verification. The identity document is kept in non-public storage, made available through an authenticated administrator review process, and deleted from the application when the review is decided. Other verification information may be retained as described in the Privacy Notice.",
          "Creator access, fees, review, revenue calculations, and payout eligibility are subject to the terms and rates shown in Creator Studio, successful verification, payment-provider requirements, and applicable law. Do not treat estimated or pending figures as a guaranteed payment.",
        ],
      },
      {
        title: "5. Your permissions and prohibited conduct",
        paragraphs: [
          "Use Scooobi respectfully and only as permitted by these Terms. In particular, do not:",
        ],
        items: [
          "Upload or share content you do not have the right to use, or content that is unlawful, deceptive, abusive, or infringing.",
          "Attempt to bypass access controls, interfere with the Service, probe or disrupt its systems, or introduce malicious code.",
          "Scrape, copy, or redistribute catalog data or content at scale, or use automated access without our written permission.",
          "Manipulate streams, likes, follows, reviews, charts, creator analytics, payments, or verification.",
          "Impersonate another person, misuse another user's account, or use the Service to harass, threaten, or defraud someone.",
        ],
      },
      {
        title: "6. Payments and third-party services",
        paragraphs: [
          "Some plans, creator features, or transactions may have fees. The price, currency, billing period, renewal, and cancellation terms shown at checkout or in the relevant feature apply to that transaction. Taxes may apply.",
          "Payment collection and payouts may be handled by external payment providers. Their terms and privacy notices apply to the parts of a transaction they process. Scooobi may keep transaction references, payment status, amounts, and payout details needed to operate the service, reconcile transactions, and meet legal obligations.",
          "Links to third-party services are provided for convenience. Scooobi does not control their services or policies.",
        ],
      },
      {
        title: "7. Copyright and content reports",
        paragraphs: [
          "If you believe content on Scooobi infringes your rights or is unlawful, send a clear report to " +
            "[INSERT CONTENT-REPORT CONTACT EMAIL]. Include your contact details, the affected content, the basis for your report, and any information reasonably needed to review it. We may restrict or remove content while investigating and may notify the uploader.",
        ],
      },
      {
        title: "8. Scooobi's intellectual property",
        paragraphs: [
          "Scooobi and its licensors own the Service software, branding, design, and materials other than user-submitted content. We give you a limited, personal, revocable, non-transferable right to use the Service as these Terms allow. No other rights are transferred to you.",
        ],
      },
      {
        title: "9. Suspension and ending your use",
        paragraphs: [
          "You may stop using Scooobi at any time. To request account closure or deletion, contact us using the details below; the app does not currently provide a self-service server-account deletion control.",
          "We may limit or suspend access where reasonably necessary to protect users, investigate suspected misuse, comply with law, or enforce these Terms. Where appropriate and lawful, we will explain the reason and any available review process. Ending access does not remove obligations or records that must be retained for legal, payment, safety, or dispute purposes.",
        ],
      },
      {
        title: "10. Availability and liability",
        paragraphs: [
          "The Service is provided as available. We work to keep it reliable, but do not promise uninterrupted access, that every release will remain available, or that all catalog or user-supplied information is complete or error-free.",
          "To the extent permitted by law, Scooobi is not responsible for indirect or consequential loss arising from use of the Service. Nothing in these Terms excludes a liability or consumer right that cannot legally be excluded or limited. This draft does not replace any mandatory protection available to you under applicable law.",
        ],
      },
      {
        title: "11. Changes and governing law",
        paragraphs: [
          "We may update these Terms when the Service or applicable requirements change. We will update the date above and, where a change materially affects users, provide notice through the Service or another reasonable channel. Continued use after an update takes effect means you accept the revised Terms, subject to rights that cannot be waived.",
          "These Terms are governed by the laws of Uganda, subject to any mandatory laws or consumer protections that apply where you live. Disputes are subject to the competent courts of Uganda unless applicable law requires another forum.",
        ],
      },
      {
        title: "12. Contact",
        paragraphs: [
          "Legal operator: " + OPERATOR + ", trading as Scooobi.",
          "Registered address: " + ADDRESS + ".",
          "For general support and rights reports, use [INSERT SUPPORT / CONTENT-REPORT EMAIL]. For privacy requests, use the privacy contact shown below.",
        ],
      },
    ],
  },
  Privacy: {
    intro:
      "This Privacy Notice explains how " +
      OPERATOR +
      ", trading as Scooobi, collects and uses information when you use the Service. It is written for the Scooobi features currently in the app, including listening, playlists, creator publishing, and creator verification.",
    sections: [
      {
        title: "1. Information Scooobi handles",
        paragraphs: ["Depending on how you use Scooobi, this may include:"],
        items: [
          "Account information: email address, username, display name, password credential, profile details, and account preferences. Passwords are handled by the authentication system and are not displayed to staff.",
          "Listener activity: searches, plays, likes, follows, saved albums, playlists, video history, queue or playback preferences, and signals used to build recommendations or account library features. Scooobi also creates account-specific release notifications from creators you follow and stores whether you have read or dismissed them.",
          "Creator information: artist name, biography, country, profile links, uploaded audio and video, artwork, release metadata, lyrics, credits, rights confirmations, and review status.",
          "Creator verification and payments: national ID document submitted for review, identity review notes, payout method and destination, payment references, amounts, and transaction status.",
          "Service and security information: session and request data needed for sign-in, CSRF protection, platform security, support, and reliable operation. The app also records service activity such as stream counts and creator performance metrics.",
          "Browser data: app settings and other local state saved by your browser, plus temporary creator media drafts stored in browser IndexedDB where that workflow is used.",
        ],
      },
      {
        title: "2. How we use information",
        paragraphs: ["We use information to:"],
        items: [
          "Create and secure accounts, provide playback, maintain your library and playlists, and respond to requests.",
          "Personalize recommendations and features you choose to use. Private-session settings are intended to prevent certain personal listening signals from being used for personalization; service events needed to deliver playback or measure catalog performance may still be processed.",
          "Operate Creator Studio, review releases and identity documents, calculate performance metrics, and administer eligible payments or payouts.",
          "Protect the Service, investigate abuse or rights complaints, prevent fraud, and comply with legal obligations.",
          "Understand service performance using first-party usage and stream metrics. These operational metrics are distinct from third-party advertising cookies; creator dashboards may show performance information about their releases.",
        ],
      },
      {
        title: "3. Public information and sharing",
        paragraphs: [
          "Information you or a creator choose to publish, such as artist profiles, releases, lyrics, covers, and public playlists, is visible to listeners. Other people may copy or share public information outside Scooobi.",
          "We share information with service providers that help host the app and database, store media, process payments, or provide other necessary operations. They may use information only to provide or support those services and are expected to protect it.",
          "Authorized Scooobi administrators can access account and moderation information when needed for support, safety, platform administration, or creator identity review. National ID documents are stored outside public media storage and are available only through the authenticated administrator review process. The application deletes the submitted document when the review is approved or rejected.",
          "Creator Studio reports show performance metrics for a creator's own releases; they do not show listeners' email addresses, usernames, or account profiles.",
          "We may disclose information if required by law, to protect users or enforce our rights, or as part of a business transfer. We do not sell personal information.",
        ],
      },
      {
        title: "4. Storage, retention, and security",
        paragraphs: [
          "Account, catalog, playlist, activity, notification, creator, and transaction information may be stored on Scooobi's backend. Browser export and reset tools cover local browser data only; they do not export or erase server-side account records.",
          "We retain information while it is needed to provide the Service and maintain your account, and for longer where needed for payment records, security, legal obligations, or disputes. Public content may remain visible until it is removed or its publication ends. The application deletes creator ID files when identity review is decided; system backups, if any, may follow separate provider retention cycles.",
          "We use access controls and other operational safeguards appropriate to the information handled. No online service can guarantee absolute security. Use a unique password and contact us promptly if you suspect unauthorized access.",
        ],
      },
      {
        title: "5. Your choices and requests",
        paragraphs: [
          "You can update supported profile information and preferences in Account settings. You can clear or reset local browser data using the app's local data tools or your browser settings; doing so does not delete your server account or synced data.",
          "You may ask to access, correct, or delete personal information, withdraw consent where processing relies on consent, or raise a privacy concern. Requests are handled under applicable law, including Uganda's Data Protection and Privacy Act, 2019. The app does not currently offer self-service server-account deletion. Email " +
            PRIVACY_EMAIL +
            " and include the email address on your account and the request you want us to handle. We may ask for reasonable information to verify your identity before acting. Some records may need to be retained where the law permits or requires.",
          "If you are in Uganda and remain concerned after contacting us, you may also contact the Personal Data Protection Office at pdpo.go.ug. Rights and procedures depend on applicable law.",
        ],
      },
      {
        title: "6. International processing",
        paragraphs: [
          "Scooobi's hosting, storage, and payment providers may process information in countries other than Uganda, depending on the provider and deployment. Where a transfer is restricted by law, the operator will use the safeguards required by that law. Contact us if you need information about a particular transfer.",
        ],
      },
      {
        title: "7. Children",
        paragraphs: [
          "Scooobi is not intended for children under 13. If you are 13 or older but under the age of majority where you live, use the Service only with permission and supervision of a parent or legal guardian. If you believe a child has provided personal information without required permission, contact us so we can review it.",
        ],
      },
      {
        title: "8. Updates and contact",
        paragraphs: [
          "We may update this Notice as the Service or applicable law changes. The date at the top shows the latest revision. Material changes will be communicated through the Service where appropriate.",
          "Legal operator: " + OPERATOR + ", trading as Scooobi. Registered address: " + ADDRESS + ".",
        ],
      },
    ],
  },
  Cookies: {
    intro:
      "Scooobi uses a small number of essential cookies for account sessions and request security. The app also uses browser storage for selected settings and local state. Browser storage such as localStorage and IndexedDB is not a cookie, but is described here because it is stored on your device.",
    sections: [
      {
        title: "1. Essential cookies",
        paragraphs: [
          "A session cookie helps the backend recognize your signed-in account and protect account-only actions. A CSRF cookie helps verify that state-changing requests were initiated by the app. These cookies support core operation and cannot be disabled in Scooobi without affecting sign-in or protected features.",
          "The session duration is controlled by the server and sign-in choices. Signing out ends the active session.",
        ],
      },
      {
        title: "2. Browser storage",
        paragraphs: [
          "Scooobi uses browser local storage for certain app settings, library and playback state, and to remember that this notice was acknowledged. Creator files associated with local studio drafts may be kept in IndexedDB until removed or browser site data is cleared. A feature may also sync data to the Scooobi backend.",
          "The Account data tools can export or reset selected Scooobi browser data. They do not include or delete server-side account, synced library, creator, or transaction records. Clearing site data in your browser may remove local settings or drafts and may sign you out.",
        ],
      },
      {
        title: "3. Analytics and third parties",
        paragraphs: [
          "Scooobi records first-party activity such as plays, searches, likes, and release performance to provide library, recommendation, safety, and Creator Studio features. These server-side service records are not advertising cookies.",
          "The current app does not configure optional third-party advertising or analytics cookies. A payment provider or an external page you choose to open may use its own cookies under its own notice and settings.",
        ],
      },
      {
        title: "4. Managing cookies and storage",
        paragraphs: [
          "You can manage or clear cookies and browser storage in your browser. Blocking essential cookies may prevent sign-in and protected actions from working. Clearing local storage may remove saved browser preferences or local state.",
          "The Scooobi cookie details panel explains the storage currently used; it does not switch optional analytics or advertising categories because none are configured in the app at this time. If that changes, this Notice and the available controls should be updated.",
        ],
      },
      {
        title: "5. Contact",
        paragraphs: [
          "For questions about cookies, browser storage, or a privacy request, contact " + PRIVACY_EMAIL + ".",
        ],
      },
    ],
  },
};

const KEYS: LegalKey[] = ["Terms", "Privacy", "Cookies"];

export default function Legal() {
  const [selected, setSelected] = useState<LegalKey>("Terms");

  useEffect(() => {
    const section = window.location.hash.slice(1) as LegalKey;
    if (KEYS.includes(section)) setSelected(section);
  }, []);

  const selectDocument = (key: LegalKey) => {
    setSelected(key);
    window.history.replaceState(null, "", `#${key}`);
  };
  const document = DOCS[selected];

  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-5 sm:px-6 sm:py-8">
      <header className="mb-6">
        <h1 className="text-3xl font-bold sm:text-4xl">Legal</h1>
        <p className="mt-2 text-sm text-muted">Last updated {UPDATED}</p>
      </header>

      <aside className="mb-6 border-l-2 border-amber-300/70 py-1 pl-4 text-sm leading-6 text-white/75">
        <strong className="text-white">Publication checklist:</strong> This is a working draft. Replace the bracketed operator, address, support, and content-report details, then have the final documents reviewed for your business before relying on them.
      </aside>

      <nav aria-label="Legal documents" role="tablist" className="mb-7 flex flex-wrap gap-6 border-b border-white/10">
        {KEYS.map((key) => (
          <button
            key={key}
            id={`legal-tab-${key}`}
            type="button"
            role="tab"
            aria-selected={selected === key}
            aria-controls="legal-document"
            onClick={() => selectDocument(key)}
            className={`relative min-h-11 px-1 text-sm font-semibold transition-colors ${
              selected === key
                ? "text-white after:absolute after:inset-x-0 after:bottom-[-1px] after:h-0.5 after:bg-accent"
                : "text-muted hover:text-white"
            }`}
          >
            {key}
          </button>
        ))}
      </nav>

      <article
        id="legal-document"
        role="tabpanel"
        aria-labelledby={`legal-tab-${selected}`}
        tabIndex={0}
        className="w-full"
      >
        <div className="mb-6 flex flex-wrap items-start justify-between gap-4 border-b border-white/10 pb-5">
          <div>
            <h2 className="text-2xl font-bold">{selected}</h2>
            <p className="mt-1 text-sm text-muted">Scooobi · Uganda</p>
          </div>
          <button
            type="button"
            onClick={() => useUI.getState().open("cookies")}
            className="min-h-10 text-sm font-semibold text-muted underline-offset-4 hover:text-white hover:underline"
          >
            Cookie details
          </button>
        </div>

        <p className="mb-8 text-sm leading-7 text-white/80">{document.intro}</p>
        <div className="space-y-7">
          {document.sections.map((section) => (
            <section key={section.title}>
              <h3 className="mb-2 text-base font-bold">{section.title}</h3>
              {section.paragraphs?.map((paragraph, index) => (
                <p key={index} className="mb-3 text-sm leading-7 text-white/75 last:mb-0">
                  {paragraph}
                </p>
              ))}
              {section.items && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-white/75">
                  {section.items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              )}
            </section>
          ))}
        </div>

        <footer className="mt-8 border-t border-white/10 pt-5 text-sm leading-6 text-muted">
          Privacy contact:{" "}
          <a className="font-semibold text-white underline underline-offset-4" href={`mailto:${PRIVACY_EMAIL}`}>
            {PRIVACY_EMAIL}
          </a>
          {selected === "Privacy" && (
            <span>
              {" "}·{" "}
              <a className="text-white underline underline-offset-4" href="https://pdpo.go.ug/" target="_blank" rel="noreferrer">
                Uganda Personal Data Protection Office
              </a>
            </span>
          )}
        </footer>
      </article>
    </main>
  );
}
