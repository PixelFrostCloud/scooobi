"use client";
import { useEffect } from "react";
import { useStudio } from "@/store/studio";
import { registerFromStudio } from "@/lib/catalog";
export default function CatalogSync(){
 useEffect(()=>{let t:ReturnType<typeof setTimeout>|undefined;const run=()=>{if(t)clearTimeout(t);t=setTimeout(()=>{registerFromStudio().catch(()=>{})},150)};run();const un=useStudio.subscribe(run);return()=>{un();if(t)clearTimeout(t)}},[]);
 return null}
