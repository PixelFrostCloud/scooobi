"use client";
import { create } from "zustand";
type CatalogStatus = "loading" | "ready" | "error";
export const useCatalog=create<{
 ver:number;
 status:CatalogStatus;
 error:string|null;
 retryCount:number;
 bump:()=>void;
 setStatus:(status:CatalogStatus,error?:string|null)=>void;
 retry:()=>void;
}>(set=>({
 ver:0,status:"loading",error:null,retryCount:0,
 bump:()=>set(s=>({ver:s.ver+1})),
 setStatus:(status,error=null)=>set({status,error}),
 retry:()=>set(s=>({status:"loading",error:null,retryCount:s.retryCount+1})),
}));
