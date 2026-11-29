# Scooobi Admin

The admin panel uses Django session authentication. Configure `DJANGO_SUPERADMIN_EMAIL` for the root administrator, then sign in at `/admin/login`. The configured superuser can grant admin access to existing active accounts from **Team & roles**. A new admin can sign in only after receiving one of the supported roles.

## Roles and enforcement

Admin roles are Django auth groups named `scooobi-admin-<role>`; the API checks the assigned role and permission on every protected request. The configured superuser is the only account with unrestricted access and the only account allowed to manage admin roles.

| Role | Permissions |
|---|---|
| Super admin | All permissions; manage admin accounts and roles |
| Moderator | Users, content, approvals, and moderation |
| Finance | Payouts and financial records |
| Support | User accounts and communications |
| Content manager | Content, approvals, creators, and communications |

The Team page only manages existing Django accounts; it does not create users or send email invitations. Disable access from the Team page or remove the assigned role. Admin sessions are tab-scoped and end on sign-out or tab close.

## Admin sections

The sidebar and direct page access are filtered by role. API authorization remains authoritative, so hiding a page or disabling a button is not the security boundary.

Several catalog, engagement, finance, and moderation tools still use browser-local demo data and are not persisted to Django. Do not treat those controls or their local activity log as production operations. The connected workflows include account status, creator review, release and podcast approvals, playlist moderation, payout status, and platform settings.

Seeded people, songs, metrics, and health values are fictional or simulated.
