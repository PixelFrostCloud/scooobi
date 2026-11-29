"use client";
import { useEffect } from "react";
import { syncListenerCatalog, syncListenerStations } from "@/lib/catalog";
import { useCatalog } from "@/store/catalog";
export default function CatalogSync(){
 const retryCount=useCatalog(state=>state.retryCount);
 useEffect(()=>{
  let live=true;
  const run=()=>{
   if(!live)return;
   void syncListenerCatalog().then(()=>{
    if(live)useCatalog.getState().setStatus("ready");
   }).catch((cause:unknown)=>{
    if(live&&useCatalog.getState().status!=="ready"){
     useCatalog.getState().setStatus("error",cause instanceof Error?cause.message:"Could not load the music catalog.");
    }
   });
   void syncListenerStations().catch(()=>{});
  };
  run();
  const poll=window.setInterval(run,30000);
  return()=>{live=false;window.clearInterval(poll)};
 },[retryCount]);
 return null}
