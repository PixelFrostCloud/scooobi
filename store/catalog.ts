"use client";
import { create } from "zustand";
export const useCatalog=create<{ver:number;bump:()=>void}>(set=>({ver:0,bump:()=>set(s=>({ver:s.ver+1}))}));
