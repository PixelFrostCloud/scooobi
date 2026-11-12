import Link from "next/link";
import Toggle from "@/components/Toggle";
export default function Playback(){return <div className="p-6 max-w-[760px]"><Link href="/settings" className="text-sm text-muted hover:text-white">← Settings</Link><h1 className="text-3xl font-bold my-4">Playback</h1>
 <Toggle k="autoplay" title="Autoplay" desc="Keep playing when your music ends. This setting is applied."/><Toggle k="crossfade" title="Crossfade songs" desc="Saved, but not applied in this demo."/><Toggle k="explicit" title="Allow explicit content" desc="Saved, but not applied in this demo."/><Toggle k="normalize" title="Normalize volume" desc="Saved, but not applied in this demo."/></div>}
