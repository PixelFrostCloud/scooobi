"use client";
import { useParams } from "next/navigation";
import { ENTITIES } from "@/lib/admin/entities";
import { EntityList } from "@/components/admin/entity";
import { card, Empty } from "@/components/studio/ui";
export default function EntityPage(){const {entity}=useParams<{entity:string}>();const e=ENTITIES[entity];
 if(!e) return <div className={card}><Empty title="Page not found" text="This admin section does not exist."/></div>;
 return <EntityList key={e.slug} e={e}/>}
