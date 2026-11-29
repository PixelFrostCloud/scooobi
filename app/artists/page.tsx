"use client";
import { artists } from "@/lib/data";
import { useLibrary } from "@/store/library";
import { useMounted } from "@/hooks/useMounted";
import CollectionGrid from "@/components/CollectionGrid";
import { useCatalog } from "@/store/catalog";
import PopularArtistsShelf from "@/components/PopularArtistsShelf";
const toItem=(a:typeof artists[number])=>({id:a.id,title:a.name,sub:"Artist",href:"/artist/"+a.id,color:a.color,src:a.image,round:true});
export default function Artists(){const {followed}=useLibrary();const m=useMounted();const catalogVersion=useCatalog(s=>s.ver);void catalogVersion;
 const catalogArtists=artists.filter(a=>a.creatorId!=null||a.id.startsWith("b-"));
 return <><PopularArtistsShelf fullPage/><CollectionGrid title="Browse artists" mine={(m?catalogArtists.filter(a=>followed.includes(a.id)):[]).map(toItem)} mineLabel="Following" emptyText="Artists you follow will appear here." all={catalogArtists.map(toItem)} allLabel="All artists"/></>}
