import Link from "next/link";
import ImagePlaceholder from "@/components/ImagePlaceholder";
import { friends, tracks } from "@/lib/data";
export default function Friends(){return <div className="p-6 max-w-[760px]"><h1 className="text-3xl font-bold mb-2">Friend Activity</h1><p className="text-sm text-muted mb-6">Demo data. No real friends are connected.</p>
 {friends.map((f,i)=>{const t=tracks[i+2];return <Link key={f.id} href={"/user/"+f.id} className="flex gap-3 items-center p-2 rounded hover:bg-white/10"><ImagePlaceholder color={f.color} className="w-12" rounded="rounded-full" label={f.name[0]}/><div className="min-w-0"><p className="font-bold">{f.name}</p><p className="text-sm text-muted truncate">{t.title} • {t.artist}</p></div></Link>})}</div>}
