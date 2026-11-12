import { audiobooks } from "@/lib/data";
import CoverCard from "@/components/CoverCard";
export default function Page(){return <div className="p-6"><h1 className="text-3xl font-bold mb-4">Audiobooks</h1><div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-2">{audiobooks.map(s=><CoverCard key={s.id} href={"/audiobooks/"+s.id} title={s.title} sub={s.by} color={s.color}/>)}</div></div>}
