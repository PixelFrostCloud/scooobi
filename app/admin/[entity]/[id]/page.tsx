"use client";
import { useParams } from "next/navigation";
import { ENTITIES } from "@/lib/admin/entities";
import { EntityDetail } from "@/components/admin/entity";
import { card, Empty } from "@/components/studio/ui";
export default function EntityDetailPage(){const {entity,id}=useParams<{entity:string;id:string}>();const e=ENTITIES[entity];
 if(!e) return <div className={card}><Empty title="Page not found" text="This admin section does not exist."/></div>;
 return <EntityDetail key={e.slug+id} e={e} id={decodeURIComponent(id)}/>}
