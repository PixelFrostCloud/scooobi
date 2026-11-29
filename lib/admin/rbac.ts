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
 if(route==="/admin"||route==="/admin/login")return null;
 const sections:[string,string][]=[
  ["/admin/users","users.write"],["/admin/artists","artists.write"],
  ["/admin/approvals","approvals.write"],["/admin/moderation","moderation.write"],
  ["/admin/payouts","payouts.write"],["/admin/packages","finance.write"],["/admin/artist-fees","finance.write"],
  ["/admin/analytics","finance.write"],["/admin/revenue","finance.write"],
  ["/admin/banners","comms.write"],["/admin/announcements","comms.write"],["/admin/notifications","comms.write"],
  ["/admin/controls","controls.write"],["/admin/health","controls.write"],["/admin/team","team.write"],["/admin/activity-log","team.write"],
  ["/admin/songs","content.write"],["/admin/videos","content.write"],["/admin/lyrics","content.write"],["/admin/podcasts","approvals.write"],
  ["/admin/playlists","content.write"],["/admin/library","content.write"],["/admin/recommendations","content.write"],
 ];
 return sections.find(([prefix])=>route===prefix||route.startsWith(`${prefix}/`))?.[1]??null;
}
export function useCan(){const role=useAdminAuth(s=>s.session?.role);return (perm:string)=>canRole(role,perm)}
