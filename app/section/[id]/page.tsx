"use client";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Card } from "@/components/Shelf";
import { SECTIONS } from "@/lib/homeItems";
import { TopMixesPage } from "@/components/PersonalizedMixes";
import { RecommendedTracksPage } from "@/components/ListenerRecommendations";
import { FavoriteArtistsPage } from "@/components/FavoriteArtistsShelf";
import { JumpBackInPage, LikedAlbumsPage } from "@/components/HomeLibraryShelves";
export default function Section(){const {id}=useParams<{id:string}>();const s=SECTIONS[id];
 if(id==="top-mixes")return <TopMixesPage/>;
 if(id==="favorite-artists")return <FavoriteArtistsPage/>;
 if(id==="recommended")return <RecommendedTracksPage/>;
 if(id==="jump-back-in")return <JumpBackInPage/>;
 if(id==="albums")return <LikedAlbumsPage/>;
 if(!s) return <div className="p-10 text-center"><h1 className="text-2xl font-bold">Section not found</h1><Link href="/" className="underline">Home</Link></div>;
 return <div className="p-6"><h1 className="text-3xl font-bold mb-4">{s.title}</h1><div className="grid gap-2" style={{gridTemplateColumns:"repeat(auto-fill,minmax(clamp(128px,14vw,192px),1fr))"}}>{s.items().map(i=><Card key={i.id} item={i} fluid/>)}</div></div>}
