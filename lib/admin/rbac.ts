"use client";
import type { RoleId } from "./types";
import { useAdminAuth } from "@/store/adminAuth";
export const PERMS:[string,string][]=[["users.write","Manage users (suspend, ban, edit)"],["artists.write","Manage artists and verification"],["content.write","Edit and take down songs, videos, lyrics, podcasts, playlists"],["approvals.write","Approve or reject submissions"],["moderation.write","Resolve reports and claims"],["payouts.write","Approve and process payouts"],["finance.write","Edit packages, fees and promo codes"],["comms.write","Banners, announcements and notifications"],["controls.write","Change platform controls"],["team.write","Manage admins and roles"]];
export const ROLES:Record<RoleId,{label:string;desc:string;perms:string[]}>={
 super:{label:"Super admin",desc:"Full access to everything.",perms:["*"]},
 moderator:{label:"Moderator",desc:"Reviews content, reports and approvals.",perms:["content.write","approvals.write","moderation.write","users.write"]},
 finance:{label:"Finance",desc:"Payouts, packages, fees and revenue.",perms:["payouts.write","finance.write"]},
 support:{label:"Support",desc:"Helps listeners and artists.",perms:["users.write","comms.write"]},
 content:{label:"Content manager",desc:"Catalog and promotion.",perms:["content.write","approvals.write","comms.write","artists.write"]}};
export const canRole=(role:RoleId|undefined,perm:string)=>!!role&&(ROLES[role]?.perms.includes("*")||ROLES[role]?.perms.includes(perm)===true);
export function adminPermissionForPath(path:string):string|null{
 const route=path.split("?")[0];
 if(route==="/hub"||route==="/hub/login")return null;
 const sections:[string,string][]=[
  ["/hub/users","users.write"],["/hub/artists","artists.write"],
  ["/hub/approvals","approvals.write"],["/hub/moderation","moderation.write"],
  ["/hub/payouts","payouts.write"],["/hub/packages","finance.write"],["/hub/artist-fees","finance.write"],
  ["/hub/analytics","finance.write"],["/hub/revenue","finance.write"],
  ["/hub/banners","comms.write"],["/hub/announcements","comms.write"],["/hub/ads","comms.write"],["/hub/notifications","comms.write"],
  ["/hub/controls","controls.write"],["/hub/health","controls.write"],["/hub/team","team.write"],["/hub/activity-log","team.write"],
  ["/hub/songs","content.write"],["/hub/videos","content.write"],["/hub/lyrics","content.write"],["/hub/podcasts","approvals.write"],
  ["/hub/playlists","content.write"],["/hub/library","content.write"],["/hub/recommendations","content.write"],
 ];
 return sections.find(([prefix])=>route===prefix||route.startsWith(`${prefix}/`))?.[1]??null;
}
export function useCan(){const role=useAdminAuth(s=>s.session?.role);return (perm:string)=>canRole(role,perm)}
