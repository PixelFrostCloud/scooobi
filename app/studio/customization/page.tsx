"use client";
import { useStudio } from "@/store/studio";
import { delBlob, putBlob, useAssetUrl } from "@/lib/studio/blob";
import { uid } from "@/lib/studio/util";
import { card, Chip, Field, input, PageTitle } from "@/components/studio/ui";
import FilePick from "@/components/studio/FilePick";
export default function Customization(){
 const {profile,setProfile}=useStudio();const av=useAssetUrl(profile.avatarId);const bn=useAssetUrl(profile.bannerId);
 const up=async(k:"avatarId"|"bannerId",f:File)=>{if(!f.type.startsWith("image/"))return;const id=uid("b");await putBlob(id,f);const old=profile[k];if(old)await delBlob(old);setProfile({[k]:id})};
 const rm=async(k:"avatarId"|"bannerId")=>{const old=profile[k];if(old)await delBlob(old);setProfile({[k]:null})};
 return <div className="max-w-[860px]"><PageTitle title="Customization" sub="How your artist page looks to listeners."/>
  <div className={card+" p-5 mb-6"}><h3 className="font-bold mb-4">Branding</h3><div className="flex flex-wrap gap-8"><div><p className="text-sm font-bold mb-2">Profile picture</p><div className="w-32 h-32 rounded-full bg-[#2a2a2a] overflow-hidden grid place-items-center text-4xl font-extrabold mb-3">{av?<img src={av} alt="" className="w-full h-full object-cover"/>:(profile.artistName[0]??"A").toUpperCase()}</div><div className="flex gap-2 items-center"><FilePick accept="image/*" label={av?"Replace":"Upload"} compact onFile={f=>up("avatarId",f)}/>{av&&<button onClick={()=>rm("avatarId")} className="text-sm underline text-muted">Remove</button>}</div></div>
   <div className="flex-1 min-w-[260px]"><p className="text-sm font-bold mb-2">Banner image</p><div className="h-32 rounded-lg bg-[#2a2a2a] overflow-hidden mb-3">{bn&&<img src={bn} alt="" className="w-full h-full object-cover"/>}</div><div className="flex gap-2 items-center"><FilePick accept="image/*" label={bn?"Replace":"Upload"} compact onFile={f=>up("bannerId",f)}/>{bn&&<button onClick={()=>rm("bannerId")} className="text-sm underline text-muted">Remove</button>}</div></div></div></div>
  <div className={card+" p-5"}><h3 className="font-bold mb-4">Basic info</h3><Field label="Artist name"><input value={profile.artistName} onChange={e=>setProfile({artistName:e.target.value})} className={input}/></Field><Field label="Bio"><textarea rows={5} value={profile.bio} onChange={e=>setProfile({bio:e.target.value})} className={input+" resize-none"}/></Field>
   <div className="grid sm:grid-cols-2 gap-4">{(["instagram","x","youtube","website"] as const).map(k=><Field key={k} label={k==="x"?"X":k[0].toUpperCase()+k.slice(1)}><input value={profile.links[k]} onChange={e=>setProfile({links:{...profile.links,[k]:e.target.value}})} className={input}/></Field>)}</div>
   <p className="text-sm text-muted">Verification: <Chip>Not verified (demo)</Chip></p></div></div>}
