"use client";
import { useEffect, useState } from "react";
import { getMediaUrl } from "@/lib/api";
// Binary files (audio, video, covers) are stored in the browser's IndexedDB, not localStorage.
const DB="sonora-studio",ST="blobs";
function open():Promise<IDBDatabase>{return new Promise((res,rej)=>{const r=indexedDB.open(DB,1);r.onupgradeneeded=()=>{r.result.createObjectStore(ST)};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)})}
export async function putBlob(id:string,b:Blob){const db=await open();await new Promise<void>((res,rej)=>{const t=db.transaction(ST,"readwrite");t.objectStore(ST).put(b,id);t.oncomplete=()=>res();t.onerror=()=>rej(t.error)});db.close()}
export async function getBlob(id:string):Promise<Blob|null>{const db=await open();const b=await new Promise<Blob|null>((res,rej)=>{const t=db.transaction(ST,"readonly").objectStore(ST).get(id);t.onsuccess=()=>res((t.result as Blob)??null);t.onerror=()=>rej(t.error)});db.close();return b}
export async function delBlob(id:string){if(id.startsWith("/media/")||id.startsWith("http"))return;const db=await open();await new Promise<void>((res)=>{const t=db.transaction(ST,"readwrite");t.objectStore(ST).delete(id);t.oncomplete=()=>res();t.onerror=()=>res()});db.close();dropUrl(id)}
const urls=new Map<string,string>();
export async function urlFor(id:string|null|undefined):Promise<string|undefined>{if(!id)return undefined;if(id.startsWith("/media/"))return getMediaUrl(id);if(id.startsWith("http"))return id;const c=urls.get(id);if(c)return c;const b=await getBlob(id);if(!b)return undefined;const u=URL.createObjectURL(b);urls.set(id,u);return u}
export function dropUrl(id:string){const u=urls.get(id);if(u){URL.revokeObjectURL(u);urls.delete(id)}}
export function useAssetUrl(id:string|null|undefined){const [u,setU]=useState<string|undefined>();useEffect(()=>{let live=true;setU(undefined);urlFor(id).then(x=>{if(live)setU(x)}).catch(()=>{});return()=>{live=false}},[id]);return u}
