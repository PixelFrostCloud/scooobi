"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
// DEMO ONLY: no real accounts, passwords are never stored or verified.
export const useAuth=create<{user:string|null;photo?:string;login:(n:string)=>void;logout:()=>void;rename:(n:string)=>void;setPhoto:(p?:string)=>void}>()(persist(set=>({user:null,photo:undefined,login:n=>set({user:n}),logout:()=>set({user:null}),rename:n=>set({user:n}),setPhoto:photo=>set({photo})}),{name:"sonora-auth"}));
