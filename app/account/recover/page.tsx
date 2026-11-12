import Link from "next/link";
import RecoverPlaylists from "@/components/RecoverPlaylists";
export default function Recover(){return <div className="p-6 max-w-[760px]"><Link href="/account" className="text-sm text-muted hover:text-white">← Account</Link><h1 className="text-3xl font-bold my-4">Recover playlists</h1><RecoverPlaylists/></div>}
