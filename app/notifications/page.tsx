import ImagePlaceholder from "@/components/ImagePlaceholder";
import { albums } from "@/lib/data";
export default function Notifications(){return <div className="p-6 max-w-[760px]"><h1 className="text-3xl font-bold mb-6">What's New</h1>
 {albums.map(a=><div key={a.id} className="flex gap-3 items-center p-2 rounded hover:bg-hover"><ImagePlaceholder color={a.color} className="w-14"/><div><p>New release: {a.name}</p><p className="text-sm text-muted">{a.artist} • Album</p></div></div>)}</div>}
