"use client";
import Link from "next/link";
import { useMemo } from "react";
import { useAdmin } from "@/store/admin";
import { card } from "@/components/studio/ui";
import { Status, ago } from "@/components/admin/parts";
import type { Col } from "@/components/admin/DataTable";
import type { Action, Entity } from "@/components/admin/entity";
import { money, nf } from "./sim";
import { refreshAdminCatalog } from "./catalog";
import { getMediaUrl } from "@/lib/api";
import { MUSIC_GENRES } from "@/lib/musicGenres";
import { deleteAdminManagedRecord, saveAdminManagedRecord, setAdminCreatorStatus, setAdminSongStatus, setAdminUserActive, updateAdminCreatorProfile, type AdminManagedCategory } from "@/lib/api";
/* eslint-disable @typescript-eslint/no-explicit-any */
const A=()=>useAdmin.getState();
const col=(key:string,label:string,sort:(r:any)=>string|number,render?:(r:any)=>React.ReactNode,align?:"right"):Col<any>=>({key,label,sort,render,align});
const chip=(v:string)=><Status v={v}/>;const dt=(t:number)=>t?new Date(t).toLocaleDateString("en-GB"):"Ã¢â‚¬â€";const yn=(b:boolean)=>b?"Yes":"No";
const sel=(key:string,label:string,options:string[],get:(r:any)=>string)=>({key,label,options,get});
const mini=(title:string,heads:string[],rows:React.ReactNode[][],empty="Nothing to show.")=><div className={card+" p-5 mb-5"}><h2 className="font-bold mb-3">{title}</h2>{rows.length===0?<p className="text-sm text-muted">{empty}</p>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="text-xs text-muted"><tr className="text-left">{heads.map(h=><th key={h} className="py-2 pr-3">{h}</th>)}</tr></thead><tbody>{rows.map((r,i)=><tr key={i} className="border-t border-white/5">{r.map((c,j)=><td key={j} className="py-2 pr-3">{c}</td>)}</tr>)}</tbody></table></div>}</div>;
// ---------- Users ----------
const useUsers=()=>useAdmin(s=>s.users);
const setUser=async(row:any,status:string)=>{await setAdminUserActive(Number(row.id),status==="active");await refreshAdminCatalog()};
const users:Entity={slug:"users",label:"User",plural:"Users",kind:"user",desc:"Listener accounts, subscriptions and activity.",useRows:useUsers,id:r=>r.id,title:r=>r.name,subtitle:r=>r.email,status:r=>r.status,
 cols:[col("name","User",r=>r.name,r=><span className="flex items-center gap-3"><span className="w-8 h-8 rounded-full bg-[#5b4b8a] grid place-items-center text-xs font-bold">{r.name[0]}</span><span><span className="block">{r.name}</span><span className="block text-xs text-muted font-normal">{r.email}</span></span></span>),col("status","Status",r=>r.status,r=>chip(r.status)),col("country","Country",r=>r.country),col("role","Role",r=>r.role),col("streams","Streams",r=>r.streams,r=>nf(r.streams),"right"),col("last","Last active",r=>r.lastActive,r=>r.lastActive?ago(r.lastActive):"Ã¢â‚¬â€"),col("joined","Joined",r=>r.joined,r=>dt(r.joined))],
 filters:[sel("status","Status",["active","suspended"],r=>r.status),sel("role","Role",["listener","artist"],r=>r.role)],
 search:r=>r.name+r.email+r.id,fields:[{key:"name",label:"Name",type:"text",readonly:true},{key:"email",label:"Email",type:"text",readonly:true},{key:"country",label:"Country",type:"text",readonly:true},{key:"role",label:"Account type",type:"text",readonly:true}],
 editPerm:"users.write",values:r=>({name:r.name,email:r.email,country:r.country,role:r.role}),save:()=>{},readonlyReason:()=>"Account profile fields are read-only here.",
 actions:r=>[{label:"Disable",perm:"users.write",reason:true,danger:true,hide:r=>r.status!=="active",run:r=>setUser(r,"suspended")},{label:"Enable",perm:"users.write",hide:r=>r.status==="active",run:r=>setUser(r,"active")}],
 stats:r=>[["Streams",nf(r.streams)],["Country",r.country],["Account type",r.role],["Joined",dt(r.joined)]],
 kpis:rows=>[["Total users",nf(rows.length)],["Disabled",nf(rows.filter(r=>r.status!=="active").length)],["Creators",nf(rows.filter(r=>r.role==="artist").length)]]};
// ---------- Artists ----------
const useArtists=()=>useAdmin(s=>s.artists);
const setArtist=async(r:any,status:"active"|"suspended")=>{await setAdminCreatorStatus(Number(r.id),status);useAdmin.getState().patch("artists",r.id,{status});await refreshAdminCatalog()};
function ArtistSections({row}:{row:any}){const songs=useAdmin(s=>s.songs);
 const list=songs.filter(x=>x.artistId===String(row.id)).slice(0,8).map(x=>[<Link key={x.id} className="underline" href={`/hub/songs/${x.id}`}>{x.title}</Link>,chip(x.status),nf(x.streams)]);
 return <>{mini("Catalog",["Song","Status","Streams"],list,"No songs.")}{mini("Professional profile",["Field","Value"],[
  ["Full name",row.fullName||"Not provided"],["Contact email",row.contactEmail||"Not provided"],["Phone",row.phone||"Not provided"],
  ["Address",row.address||"Not provided"],["City",row.city||"Not provided"],["Postal code",row.postalCode||"Not provided"],["Tax ID",row.taxId||"Not provided"],
 ])}{mini("Record label",["Field","Value"],[
  ["Name",row.labelName||"Not configured"],["Legal name",row.labelLegalName||"Not provided"],["Registration",row.labelRegistrationNumber||"Not provided"],
  ["Tax ID",row.labelTaxId||"Not provided"],["Country",row.labelCountry||"Not provided"],["Address",row.labelAddress||"Not provided"],
  ["City",row.labelCity||"Not provided"],["Postal code",row.labelPostalCode||"Not provided"],["Email",row.labelEmail||"Not provided"],
  ["Phone",row.labelPhone||"Not provided"],["Website",row.labelWebsite||"Not provided"],["Status",row.labelActive?"Active":"Inactive"],
  ["Logo",row.labelLogoId?<img src={getMediaUrl(row.labelLogoId)} alt="" className="h-12 w-12 rounded object-contain"/>:"No logo"],
 ])}{mini("Identity verification",["Status","Submitted"],[[row.identityStatus,row.identitySubmittedAt?dt(Date.parse(row.identitySubmittedAt)):"Not submitted"]])}</>}
const artists:Entity={slug:"artists",label:"Artist",plural:"Artists",kind:"artist",desc:"Creator accounts and published catalog on Scooobi.",useRows:useArtists,id:r=>r.id,title:r=>r.name,subtitle:r=>`${r.genre} Ã¢â‚¬Â¢ ${r.country}`,status:r=>r.status,
 cols:[col("name","Artist",r=>r.name,r=><span className="flex items-center gap-2">{r.name}{r.verified&&<span title="Verified" className="w-4 h-4 rounded-full bg-accent text-black text-[10px] grid place-items-center">Ã¢Å“â€œ</span>}</span>),col("status","Status",r=>r.status,r=>chip(r.status)),col("genre","Genre",r=>r.genre),col("songs","Songs",r=>r.songs,r=>nf(r.songs),"right"),col("streams","Streams",r=>r.streams,r=>nf(r.streams),"right"),col("followers","Followers",r=>r.followers,r=>nf(r.followers),"right"),col("fee","Fee paid",r=>yn(r.feePaid),r=>chip(r.feePaid?"paid":"pending")),col("joined","Joined",r=>r.joined,r=>dt(r.joined))],
 filters:[sel("status","Status",["pending","active","suspended"],r=>r.status),sel("verified","Identity verified",["Yes","No"],r=>yn(r.verified))],search:r=>r.name+r.email+r.id,
 fields:[
  {key:"name",label:"Artist name",type:"text",required:true},{key:"email",label:"Account email",type:"text",readonly:true},{key:"country",label:"Country",type:"text",required:true},
  {key:"identityStatus",label:"Identity status",type:"text",readonly:true},{key:"payout",label:"Payout number",type:"text"},
  {key:"fullName",label:"Full legal name",type:"text"},{key:"contactEmail",label:"Contact email",type:"text"},{key:"phone",label:"Phone number",type:"text"},
  {key:"address",label:"Street address",type:"text"},{key:"city",label:"City",type:"text"},{key:"postalCode",label:"Postal code",type:"text"},{key:"taxId",label:"Tax / registration ID",type:"text"},
  {key:"labelName",label:"Record label name",type:"text"},{key:"labelLegalName",label:"Label legal name",type:"text"},{key:"labelRegistrationNumber",label:"Label registration number",type:"text"},
  {key:"labelTaxId",label:"Label tax ID",type:"text"},{key:"labelCountry",label:"Label country",type:"text"},{key:"labelAddress",label:"Label street address",type:"text"},
  {key:"labelCity",label:"Label city",type:"text"},{key:"labelPostalCode",label:"Label postal code",type:"text"},{key:"labelEmail",label:"Label business email",type:"text"},
  {key:"labelPhone",label:"Label phone",type:"text"},{key:"labelWebsite",label:"Label website",type:"text"},{key:"labelDescription",label:"Label description",type:"textarea"},
  {key:"labelActive",label:"Label active",type:"switch"},
 ],
 editPerm:"artists.write",
 values:r=>({name:r.name,email:r.email,country:r.country,identityStatus:r.identityStatus,payout:r.payout,fullName:r.fullName,contactEmail:r.contactEmail,phone:r.phone,address:r.address,city:r.city,postalCode:r.postalCode,taxId:r.taxId,labelName:r.labelName,labelLegalName:r.labelLegalName,labelRegistrationNumber:r.labelRegistrationNumber,labelTaxId:r.labelTaxId,labelCountry:r.labelCountry,labelAddress:r.labelAddress,labelCity:r.labelCity,labelPostalCode:r.labelPostalCode,labelEmail:r.labelEmail,labelPhone:r.labelPhone,labelWebsite:r.labelWebsite,labelDescription:r.labelDescription,labelActive:r.labelActive}),
 save:async(r,v)=>{await updateAdminCreatorProfile(Number(r.id),{artistName:v.name,country:v.country,payout:v.payout,fullName:v.fullName,contactEmail:v.contactEmail,phone:v.phone,address:v.address,city:v.city,postalCode:v.postalCode,taxId:v.taxId,labelName:v.labelName,labelLegalName:v.labelLegalName,labelRegistrationNumber:v.labelRegistrationNumber,labelTaxId:v.labelTaxId,labelCountry:v.labelCountry,labelAddress:v.labelAddress,labelCity:v.labelCity,labelPostalCode:v.labelPostalCode,labelEmail:v.labelEmail,labelPhone:v.labelPhone,labelWebsite:v.labelWebsite,labelDescription:v.labelDescription,labelActive:v.labelActive});await refreshAdminCatalog()},
 actions:r=>[{label:"Approve application",perm:"artists.write",hide:r=>r.status!=="pending",run:r=>setArtist(r,"active")},
  {label:"Suspend",perm:"artists.write",reason:true,danger:true,hide:r=>r.status!=="active",run:r=>setArtist(r,"suspended")},
  {label:"Restore",perm:"artists.write",hide:r=>r.status!=="suspended",run:r=>setArtist(r,"active")}],
 bulk:[{label:"Approve applications",perm:"artists.write",hide:rows=>!rows.some(r=>r.status==="pending"),run:async rows=>{for(const r of rows)if(r.status==="pending")await setArtist(r,"active")}}],
 stats:r=>[["Songs",nf(r.songs)],["Streams",nf(r.streams)],["Followers",nf(r.followers)],["Fee",r.feePaid?"Paid":"Unpaid"],["Joined",dt(r.joined)]],Sections:ArtistSections,
 kpis:rows=>[["Artists",nf(rows.length)],["Pending applications",nf(rows.filter(r=>r.status==="pending").length)],["Identity verified",nf(rows.filter(r=>r.verified).length)],["Suspended",nf(rows.filter(r=>r.status==="suspended").length)]]};
// ---------- Songs ----------
const useSongs=()=>useAdmin(s=>s.songs);
const songSet=async(id:string,decision:"takedown"|"restore",note="")=>{await setAdminSongStatus(id,decision,note);await refreshAdminCatalog()};
function SongSections({row}:{row:any}){return <>{mini("Artist",["Name",""],[[row.artist,<Link key="a" className="underline" href={`/hub/artists/${row.artistId}`}>Open artist</Link>]])}</>}
const songs:Entity={slug:"songs",label:"Song",plural:"Songs",kind:"song",desc:"Catalog and content review, takedowns and featuring.",useRows:useSongs,id:r=>r.id,title:r=>r.title,subtitle:r=>`${r.artist} Ã¢â‚¬Â¢ ${r.genre}`,status:r=>r.status,
 cols:[col("title","Song",r=>r.title,r=><span><span className="block">{r.title}</span><span className="block text-xs text-muted font-normal">{r.artist}</span></span>),col("status","Status",r=>r.status,r=>chip(r.status)),col("genre","Genre",r=>r.genre),col("streams","Streams",r=>r.streams,r=>nf(r.streams),"right"),col("likes","Likes",r=>r.likes,r=>nf(r.likes),"right"),col("explicit","Explicit",r=>yn(r.explicit)),col("media","Media",r=>(r.hasVideo?1:0)+(r.hasLyrics?1:0),r=>`${r.hasVideo?"Video ":""}${r.hasLyrics?"Lyrics":""}`||"Audio"),col("submitted","Submitted",r=>r.submitted,r=>dt(r.submitted))],
 filters:[sel("status","Status",["live","pending","rejected","takedown","draft"],r=>r.status),sel("genre","Genre",[...MUSIC_GENRES,"Other"],r=>r.genre),sel("explicit","Explicit",["Yes","No"],r=>yn(r.explicit))],search:r=>r.title+r.artist+r.id,
 fields:[{key:"title",label:"Title",type:"text",readonly:true},{key:"album",label:"Album",type:"text",readonly:true},{key:"genre",label:"Genre",type:"text",readonly:true},{key:"explicit",label:"Explicit",type:"switch",readonly:true},{key:"reviewNote",label:"Review note",type:"textarea",readonly:true}],
 editPerm:"content.write",values:r=>({title:r.title,album:r.album,genre:r.genre,explicit:r.explicit,reviewNote:r.reviewNote}),save:()=>{},readonlyReason:()=>"Song metadata is managed by its creator. Review actions update the live catalog.",
 actions:r=>[{label:"Take down",perm:"content.write",reason:true,danger:true,hide:r=>r.status!=="live",run:(r,x)=>songSet(r.id,"takedown",x)},
  {label:"Restore",perm:"content.write",hide:r=>r.status!=="takedown",run:r=>songSet(r.id,"restore")}],
 bulk:[
  {label:"Take down live",perm:"content.write",danger:true,hide:rows=>!rows.some(r=>r.status==="live"),run:async rows=>{for(const r of rows)if(r.status==="live")await songSet(r.id,"takedown","Removed by Scooobi content administration.")}},
  {label:"Restore taken down",perm:"content.write",hide:rows=>!rows.some(r=>r.status==="takedown"),run:async rows=>{for(const r of rows)if(r.status==="takedown")await songSet(r.id,"restore")}},
 ],
 stats:r=>[["Streams",nf(r.streams)],["Likes",nf(r.likes)],["Duration",`${Math.floor(r.duration/60)}:${String(r.duration%60).padStart(2,"0")}`],["Submitted",dt(r.submitted)]],Sections:SongSections,
 kpis:rows=>[["Songs",nf(rows.length)],["Live",nf(rows.filter(r=>r.status==="live").length)],["Pending review",nf(rows.filter(r=>r.status==="pending").length)],["Taken down",nf(rows.filter(r=>r.status==="takedown").length)]]};
// ---------- generic store-backed helpers ----------
const rowsOf=(k:any)=>()=>useAdmin(s=>(s as any)[k] as any[]);
const RECORD_CATEGORY = {
 reports:"reports",
 packages:"packages",
 banners:"banners",
 announcements:"announcements",
 notifications:"notifications",
 ads:"ads",
} as const satisfies Record<string, AdminManagedCategory>;
const withoutId=(value:Record<string,unknown>)=>{const {id,...data}=value;return data};
const saveManaged=async(k:keyof typeof RECORD_CATEGORY,id:string,value:Record<string,unknown>)=>{
 const result=await saveAdminManagedRecord(RECORD_CATEGORY[k],id,withoutId(value));
 A().patch(k,id,result.record);
};
const createManaged=async(k:keyof typeof RECORD_CATEGORY,item:Record<string,unknown>)=>{
 const title=String(item.name??item.title??"record").toLowerCase();
 const slug=title.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"").slice(0,40)||"record";
 const id=String(item.code??item.id??(k==="packages"?slug:`${slug}-${globalThis.crypto.randomUUID()}`));
 const result=await saveAdminManagedRecord(RECORD_CATEGORY[k],id,withoutId({...item,id}));
 A().add(k,result.record);
};
const patchManaged=async(k:keyof typeof RECORD_CATEGORY,r:any,patch:Record<string,unknown>)=>saveManaged(k,r.id,{...r,...patch});
const deleteManaged=async(k:keyof typeof RECORD_CATEGORY,id:string)=>{
 await deleteAdminManagedRecord(RECORD_CATEGORY[k],id);
 A().del(k,id);
};
const patchSave=(k:keyof typeof RECORD_CATEGORY,keys:string[])=>(r:any,v:Record<string,unknown>)=>saveManaged(k,r.id,{...r,...Object.fromEntries(keys.map(x=>[x,v[x]]))});
const simple=(k:any,keys:string[])=>({useRows:rowsOf(k),id:(r:any)=>r.id,save:patchSave(k,keys),values:(r:any)=>Object.fromEntries(keys.map(x=>[x,r[x]]))});
const setS=(k:keyof typeof RECORD_CATEGORY,status:string)=>(r:any)=>patchManaged(k,r,{status});
// ---------- Videos ----------
const videos:Entity={slug:"videos",label:"Video",plural:"Videos",kind:"video",desc:"Creator-uploaded videos and their linked release status.",...simple("videos",[]),title:r=>r.title,subtitle:r=>r.artist,status:r=>r.status,
 cols:[col("title","Video",r=>r.title,r=><span className="flex items-center gap-3">{r.coverId?<img src={getMediaUrl(r.coverId)} alt="" className="h-12 w-12 rounded-md object-cover"/>:<span className="h-12 w-12 rounded-md bg-white/10"/>}<span><span className="block">{r.title}</span><span className="block text-xs text-muted font-normal">{r.artist}</span></span></span>),col("status","Status",r=>r.status,r=>chip(r.status)),col("synced","Audio sync",r=>r.audioId?r.synced:false,r=>r.audioId?chip(r.synced?"active":"flagged"):chip("video only")),col("duration","Length",r=>r.duration,r=>`${Math.floor(r.duration/60)}:${String(r.duration%60).padStart(2,"0")}`),col("views","Video plays",r=>r.views,r=>nf(r.views),"right"),col("submitted","Submitted",r=>r.submitted,r=>dt(r.submitted))],
 filters:[sel("status","Status",["live","pending","rejected","takedown","draft"],r=>r.status),sel("synced","Synced",["Yes","No"],r=>yn(r.synced))],search:r=>r.title+r.artist,
 fields:[],editPerm:"content.write",values:()=>({}),save:()=>{},readonlyReason:()=>"Video media is managed with its linked song release.",
 actions:r=>[{label:"Take down linked release",perm:"content.write",reason:true,danger:true,hide:r=>r.status!=="live",run:(r,x)=>songSet(r.id,"takedown",x)},{label:"Restore linked release",perm:"content.write",hide:r=>r.status!=="takedown",run:r=>songSet(r.id,"restore")}],
 stats:r=>[["Video plays",nf(r.views)],["Synced",yn(r.synced)],["Length",`${r.duration}s`],["Submitted",dt(r.submitted)]]};
// ---------- Lyrics ----------
const lyrics:Entity={slug:"lyrics",label:"Lyrics",plural:"Lyrics",kind:"song",desc:"Actual creator-submitted lyrics. Review actions apply to the linked release.",...simple("lyrics",[]),title:r=>r.songTitle,subtitle:r=>r.artist,status:r=>r.status,
 cols:[col("song","Song",r=>r.songTitle,r=><span><span className="block">{r.songTitle}</span><span className="block text-xs text-muted font-normal">{r.artist}</span></span>),col("status","Release status",r=>r.status,r=>chip(r.status)),col("lines","Lines",r=>r.lines,r=>nf(r.lines),"right"),col("synced","Timed lines",r=>yn(r.synced)),col("language","Language",r=>r.language),col("submitted","Submitted",r=>r.submitted,r=>dt(r.submitted))],
 filters:[sel("status","Release status",["live","pending","draft","rejected","takedown"],r=>r.status),sel("synced","Timed lines",["Yes","No"],r=>yn(r.synced))],search:r=>r.songTitle+r.artist,
 fields:[],editPerm:"content.write",values:()=>({}),save:()=>{},readonlyReason:()=>"Lyrics are managed by the creator and reviewed with the linked release.",
 actions:()=>[],
 stats:r=>[["Lines",String(r.lines)],["Timed lines",yn(r.synced)],["Language",r.language],["Submitted",dt(r.submitted)]],
 Sections:({row}:{row:any})=>mini("Lyrics preview",["Line"],row.sample.map((s:string)=>[s]))};
// ---------- Moderation (reports) ----------
const target=(r:any)=>r.kind==="user"?`/hub/users/${r.targetId}`:r.kind==="song"||r.kind==="lyrics"?`/hub/songs/${r.targetId}`:null;
const updateReport=async(r:any,patch:Record<string,unknown>)=>{const result=await saveAdminManagedRecord("reports",r.id,{...r,...patch});A().patch("reports",r.id,result.record)};
const moderation:Entity={slug:"moderation",label:"Report",plural:"Moderation",kind:"generic",desc:"Reports and content claims from listeners.",useRows:rowsOf("reports"),id:r=>r.id,title:r=>r.reason,subtitle:r=>`${r.kind}: ${r.targetName}`,status:r=>r.status,
 cols:[col("reason","Reason",r=>r.reason),col("kind","Type",r=>r.kind),col("target","Target",r=>r.targetName),col("severity","Severity",r=>r.severity,r=>chip(r.severity)),col("status","Status",r=>r.status,r=>chip(r.status)),col("t","Reported",r=>r.t,r=>ago(r.t)),col("by","Reporter",r=>r.reporter)],
 filters:[sel("status","Status",["open","actioned","dismissed"],r=>r.status),sel("severity","Severity",["high","medium","low"],r=>r.severity),sel("kind","Type",["song","user","lyrics","playlist","comment"],r=>r.kind)],search:r=>r.reason+r.targetName+r.reporter,
 fields:[{key:"reason",label:"Reason",type:"text",readonly:true},{key:"detail",label:"Details",type:"textarea",readonly:true},{key:"severity",label:"Severity",type:"select",options:["low","medium","high"]},{key:"resolution",label:"Resolution note",type:"textarea"}],editPerm:"moderation.write",values:r=>({reason:r.reason,detail:r.detail,severity:r.severity,resolution:r.resolution}),save:(r,v)=>updateReport(r,{severity:v.severity,resolution:v.resolution}),
 actions:r=>[{label:"Remove content",perm:"moderation.write",reason:true,danger:true,hide:r=>r.status!=="open"||(r.kind!=="song"&&r.kind!=="lyrics"),run:async(r,x)=>{await setAdminSongStatus(r.targetId,"takedown",x);await updateReport(r,{status:"actioned",resolution:`Content removed: ${x}`});await refreshAdminCatalog()}},
  {label:"Suspend user",perm:"moderation.write",reason:true,danger:true,hide:r=>r.status!=="open"||r.kind!=="user",run:async(r,x)=>{await setAdminUserActive(Number(r.targetId),false);await updateReport(r,{status:"actioned",resolution:`User suspended: ${x}`});await refreshAdminCatalog()}},
  {label:"Mark actioned",perm:"moderation.write",reason:true,hide:r=>r.status!=="open",run:(r,x)=>updateReport(r,{status:"actioned",resolution:x})},{label:"Dismiss",perm:"moderation.write",reason:true,hide:r=>r.status!=="open",run:(r,x)=>updateReport(r,{status:"dismissed",resolution:x})},{label:"Escalate",perm:"moderation.write",hide:r=>r.status!=="open"||r.severity==="high",run:r=>updateReport(r,{severity:"high"})},{label:"Reopen",perm:"moderation.write",hide:r=>r.status==="open",run:r=>updateReport(r,{status:"open"})}],
 bulk:[{label:"Dismiss",perm:"moderation.write",run:async rows=>{for(const r of rows)if(r.status==="open")await updateReport(r,{status:"dismissed",resolution:"Bulk dismissed"})}}],stats:r=>[["Severity",r.severity],["Type",r.kind],["Reported",ago(r.t)],["Reporter",r.reporter],["Status",r.status]],
 Sections:({row}:{row:any})=>{const t=target(row);return mini("Target",["Item",""],[[row.targetName,t?<Link key="t" className="underline" href={t}>Open</Link>:"-"]])},
 kpis:rows=>[["Open",nf(rows.filter(r=>r.status==="open").length)],["High severity",nf(rows.filter(r=>r.status==="open"&&r.severity==="high").length)],["Actioned",nf(rows.filter(r=>r.status==="actioned").length)],["Dismissed",nf(rows.filter(r=>r.status==="dismissed").length)]]};
// ---------- Packages ----------
const packages:Entity={slug:"packages",label:"Package",plural:"Packages",kind:"generic",desc:"Subscription plans shown on the Premium page.",useRows:rowsOf("packages"),id:r=>r.id,title:r=>r.name,subtitle:r=>`${money(r.price)} / ${r.period}`,status:r=>r.active?"active":"paused",
 cols:[col("name","Package",r=>r.name),col("price","Price",r=>r.price,r=>money(r.price),"right"),col("period","Billing",r=>r.period),col("subs","Subscribers",r=>r.subscribers,r=>nf(r.subscribers),"right"),col("rev","Monthly revenue",r=>r.price*r.subscribers,r=>money(r.price*r.subscribers),"right"),col("trial","Trial",r=>r.trialDays,r=>r.trialDays?`${r.trialDays} days`:"None"),col("active","Status",r=>yn(r.active),r=>chip(r.active?"active":"paused"))],
 search:r=>r.name, fields:[{key:"name",label:"Name",type:"text",required:true},{key:"price",label:"Price (UGX)",type:"number",required:true},{key:"period",label:"Billing period",type:"select",options:["month","2 months","year"]},{key:"features",label:"Features (one per line)",type:"textarea"},{key:"adFree",label:"Ad-free music",type:"switch"},{key:"offlineDownloads",label:"Offline downloads",type:"switch"},{key:"videos",label:"Music videos",type:"switch"},{key:"accounts",label:"Included accounts",type:"number"},{key:"duoMix",label:"Duo Mix",type:"switch"},{key:"familyMix",label:"Family Mix",type:"switch"},{key:"parentalControls",label:"Parental controls",type:"switch"},{key:"active",label:"Active (visible to listeners)",type:"switch"}],editPerm:"finance.write",
 values:r=>({name:r.name,price:r.price,period:r.period,features:r.features.join("\n"),...r.entitlements,active:r.active}),save:(r,v)=>patchManaged("packages",r,{name:v.name,price:Number(v.price),period:v.period,features:String(v.features??"").split("\n").map(s=>s.trim()).filter(Boolean),entitlements:{adFree:Boolean(v.adFree),offlineDownloads:Boolean(v.offlineDownloads),videos:Boolean(v.videos),accounts:Number(v.accounts)||0,duoMix:Boolean(v.duoMix),familyMix:Boolean(v.familyMix),parentalControls:Boolean(v.parentalControls)},active:v.active}),
 create:{label:"New package",perm:"finance.write",defaults:{name:"",price:9900,period:"month",features:"",adFree:false,offlineDownloads:false,videos:false,accounts:1,duoMix:false,familyMix:false,parentalControls:false,active:false},make:v=>createManaged("packages",{name:v.name,price:Number(v.price),period:v.period,features:String(v.features??"").split("\n").map(s=>s.trim()).filter(Boolean),entitlements:{adFree:Boolean(v.adFree),offlineDownloads:Boolean(v.offlineDownloads),videos:Boolean(v.videos),accounts:Number(v.accounts)||0,duoMix:Boolean(v.duoMix),familyMix:Boolean(v.familyMix),parentalControls:Boolean(v.parentalControls)},active:!!v.active,subscribers:0})},
 actions:r=>[{label:"Activate",perm:"finance.write",hide:r=>r.active,run:r=>patchManaged("packages",r,{active:true})},{label:"Deactivate",perm:"finance.write",reason:true,hide:r=>!r.active,run:r=>patchManaged("packages",r,{active:false})}],
 stats:r=>[["Price",money(r.price)],["Subscribers",nf(r.subscribers)],["Monthly revenue",money(r.price*r.subscribers)],["Trial",r.trialDays?`${r.trialDays} days`:"None"],["Features",String(r.features.length)]],
 kpis:rows=>[["Packages",String(rows.length)],["Active",String(rows.filter(r=>r.active).length)],["Subscribers",nf(rows.reduce((a,r)=>a+r.subscribers,0))],["Monthly revenue",money(rows.reduce((a,r)=>a+r.price*r.subscribers,0))]]};
// ---------- Banners ----------
const banners:Entity={slug:"banners",label:"Banner",plural:"Banners",kind:"generic",desc:"Promotional banners shown in the listener app.",...simple("banners",["title","subtitle","cta","href","color","placement","start","end"]),title:r=>r.title,subtitle:r=>`${r.placement} Ã¢â‚¬Â¢ ${r.start} to ${r.end}`,status:r=>r.status,
 cols:[col("title","Banner",r=>r.title),col("placement","Placement",r=>r.placement),col("status","Status",r=>r.status,r=>chip(r.status)),col("start","Schedule",r=>r.start,r=>`${r.start} Ã¢â€ â€™ ${r.end}`),col("imp","Impressions",r=>r.impressions,r=>nf(r.impressions),"right"),col("clicks","Clicks",r=>r.clicks,r=>nf(r.clicks),"right"),col("ctr","CTR",r=>r.impressions?r.clicks/r.impressions:0,r=>r.impressions?`${(r.clicks/r.impressions*100).toFixed(1)}%`:"-","right")],
 filters:[sel("status","Status",["active","paused","draft","ended"],r=>r.status),sel("placement","Placement",["home","search","premium"],r=>r.placement)],search:r=>r.title+r.subtitle,
 fields:[{key:"title",label:"Title",type:"text",required:true},{key:"subtitle",label:"Subtitle",type:"text"},{key:"cta",label:"Button text",type:"text"},{key:"href",label:"Link (path)",type:"text"},{key:"color",label:"Color",type:"color"},{key:"placement",label:"Placement",type:"select",options:["home","search","premium"]},{key:"start",label:"Start date",type:"date"},{key:"end",label:"End date",type:"date"}],editPerm:"comms.write",
 create:{label:"New banner",perm:"comms.write",defaults:{title:"",subtitle:"",cta:"Learn more",href:"/",color:"#5b4b8a",placement:"home",start:new Date().toISOString().slice(0,10),end:new Date(Date.now()+14*86400000).toISOString().slice(0,10)},make:v=>createManaged("banners",{...v,status:"draft",impressions:0,clicks:0})},
 actions:r=>[{label:"Activate",perm:"comms.write",hide:r=>r.status==="active",run:setS("banners","active")},{label:"Pause",perm:"comms.write",hide:r=>r.status!=="active",run:setS("banners","paused")},{label:"End",perm:"comms.write",hide:r=>r.status==="ended",run:setS("banners","ended")},{label:"Delete",perm:"comms.write",danger:true,confirm:"Deletes this banner.",run:r=>deleteManaged("banners",r.id)}],
 stats:r=>[["Impressions",nf(r.impressions)],["Clicks",nf(r.clicks)],["CTR",r.impressions?`${(r.clicks/r.impressions*100).toFixed(1)}%`:"-"],["Starts",r.start],["Ends",r.end]],
 Sections:({row}:{row:any})=><div className={card+" p-5"}><h2 className="font-bold mb-3">Preview</h2><div className="rounded-lg p-5 flex items-center gap-4" style={{background:row.color}}><div className="flex-1 min-w-0"><p className="text-xl font-extrabold">{row.title}</p><p className="text-sm opacity-90">{row.subtitle}</p></div><span className="bg-white text-black font-bold rounded-full px-4 py-2 text-sm">{row.cta}</span></div></div>};
// ---------- Announcements ----------
const announcements:Entity={slug:"announcements",label:"Announcement",plural:"Announcements",kind:"generic",desc:"Site-wide notices shown at the top of the listener app.",...simple("announcements",["title","body","level","audience","start","end"]),title:r=>r.title,subtitle:r=>`${r.audience} Ã¢â‚¬Â¢ ${r.level}`,status:r=>r.status,
 cols:[col("title","Announcement",r=>r.title),col("audience","Audience",r=>r.audience),col("level","Level",r=>r.level,r=>chip(r.level==="warning"?"warning":r.level==="success"?"active":"info")),col("status","Status",r=>r.status,r=>chip(r.status)),col("start","Schedule",r=>r.start,r=>`${r.start} Ã¢â€ â€™ ${r.end}`)],
 filters:[sel("status","Status",["active","draft","ended"],r=>r.status),sel("audience","Audience",["all","premium","artists"],r=>r.audience)],search:r=>r.title+r.body,
 fields:[{key:"title",label:"Title",type:"text",required:true},{key:"body",label:"Message",type:"textarea",required:true},{key:"level",label:"Level",type:"select",options:["info","warning","success"]},{key:"audience",label:"Audience",type:"select",options:["all","premium","artists"]},{key:"start",label:"Start date",type:"date"},{key:"end",label:"End date",type:"date"}],editPerm:"comms.write",
 create:{label:"New announcement",perm:"comms.write",defaults:{title:"",body:"",level:"info",audience:"all",start:new Date().toISOString().slice(0,10),end:new Date(Date.now()+7*86400000).toISOString().slice(0,10)},make:v=>createManaged("announcements",{...v,status:"draft"})},
 actions:r=>[{label:"Publish",perm:"comms.write",hide:r=>r.status==="active",run:setS("announcements","active")},{label:"End",perm:"comms.write",hide:r=>r.status!=="active",run:setS("announcements","ended")},{label:"Delete",perm:"comms.write",danger:true,confirm:"Deletes this announcement.",run:r=>deleteManaged("announcements",r.id)}],stats:r=>[["Audience",r.audience],["Level",r.level],["Starts",r.start],["Ends",r.end],["Status",r.status]]};
// ---------- Ads ----------
const ads:Entity={slug:"ads",label:"Ad campaign",plural:"Ads",kind:"generic",desc:"Audio ads inserted for listeners without an ad-free package.",...simple("ads",["title","advertiser","body","audioUrl","imageUrl","destinationUrl","intervalTracks","start","end"]),title:r=>r.title,subtitle:r=>`${r.advertiser} Ã¢â‚¬Â¢ every ${r.intervalTracks} tracks`,status:r=>r.status,
 cols:[col("title","Campaign",r=>r.title),col("advertiser","Advertiser",r=>r.advertiser),col("interval","Frequency",r=>r.intervalTracks,r=>`Every ${r.intervalTracks} tracks`),col("status","Status",r=>r.status,r=>chip(r.status)),col("start","Schedule",r=>r.start,r=>`${r.start} Ã¢â€ â€™ ${r.end}`)],
 filters:[sel("status","Status",["active","paused","draft","ended"],r=>r.status)],search:r=>r.title+r.advertiser+r.body,
 fields:[{key:"title",label:"Ad title",type:"text",required:true},{key:"advertiser",label:"Advertiser",type:"text",required:true},{key:"body",label:"Ad message",type:"textarea"},{key:"audioUrl",label:"Audio URL",type:"text",required:true},{key:"imageUrl",label:"Image URL",type:"text"},{key:"destinationUrl",label:"Destination URL",type:"text"},{key:"intervalTracks",label:"Tracks between ads",type:"number"},{key:"start",label:"Start date",type:"date"},{key:"end",label:"End date",type:"date"}],editPerm:"comms.write",
 create:{label:"New ad campaign",perm:"comms.write",defaults:{title:"",advertiser:"",body:"",audioUrl:"",imageUrl:"",destinationUrl:"/",intervalTracks:3,start:new Date().toISOString().slice(0,10),end:new Date(Date.now()+14*86400000).toISOString().slice(0,10)},make:v=>createManaged("ads",{...v,status:"draft"})},
 actions:r=>[{label:"Activate",perm:"comms.write",hide:r=>r.status==="active",run:setS("ads","active")},{label:"Pause",perm:"comms.write",hide:r=>r.status!=="active",run:setS("ads","paused")},{label:"End",perm:"comms.write",hide:r=>r.status==="ended",run:setS("ads","ended")},{label:"Delete",perm:"comms.write",danger:true,confirm:"Deletes this ad campaign.",run:r=>deleteManaged("ads",r.id)}],
 stats:r=>[["Advertiser",r.advertiser],["Frequency",`Every ${r.intervalTracks} tracks`],["Starts",r.start],["Ends",r.end],["Status",r.status]]};
// ---------- Notifications ----------
const notifications:Entity={slug:"notifications",label:"Notification",plural:"Notifications",kind:"generic",desc:"Broadcast in-app messages to listeners and artists.",...simple("notifications",["title","body","audience","channel"]),title:r=>r.title,subtitle:r=>`${r.audience} Ã¢â‚¬Â¢ ${r.channel}`,status:r=>r.status,
 cols:[col("title","Notification",r=>r.title),col("audience","Audience",r=>r.audience),col("channel","Channel",r=>r.channel),col("status","Status",r=>r.status,r=>chip(r.status)),col("sent","Delivered",r=>r.sent??0,r=>r.sent==null?"-":nf(r.sent),"right"),col("open","Open rate",r=>r.sent?r.opened/r.sent:0,r=>r.sent?`${Math.round(r.opened/r.sent*100)}%`:"-","right"),col("t","Created",r=>r.t,r=>dt(r.t))],
 filters:[sel("status","Status",["draft","scheduled","sent"],r=>r.status),sel("channel","Channel",["in-app","email","push"],r=>r.channel)],search:r=>r.title+r.body,
 fields:[{key:"title",label:"Title",type:"text",required:true},{key:"body",label:"Message",type:"textarea",required:true},{key:"audience",label:"Audience",type:"select",options:["all","premium","artists"]},{key:"channel",label:"Channel",type:"select",options:["in-app"]}],editPerm:"comms.write",
 create:{label:"New notification",perm:"comms.write",defaults:{title:"",body:"",audience:"all",channel:"in-app"},make:v=>createManaged("notifications",{...v,status:"draft",sent:null,opened:0,t:Date.now()})},
 actions:r=>[{label:"Send now",perm:"comms.write",confirm:"Sends this in-app notification to the selected audience.",hide:r=>r.status==="sent",run:r=>patchManaged("notifications",r,{status:"sent",t:Date.now()})},{label:"Delete",perm:"comms.write",danger:true,confirm:"Deletes this notification.",hide:r=>r.status==="sent",run:r=>deleteManaged("notifications",r.id)}],stats:r=>[["Audience",r.audience],["Channel",r.channel],["Delivered",r.sent==null?"-":nf(r.sent)],["Opened",nf(r.opened)],["Created",dt(r.t)]]};
export const ENTITIES:Record<string,Entity>={users,artists,songs,videos,lyrics,moderation,packages,banners,announcements,ads,notifications};
