"use client";
import { create } from "zustand";
export const useProgress=create<{pos:number;dur:number;set:(p:{pos?:number;dur?:number})=>void}>(set=>({pos:0,dur:0,set:p=>set(p)}));
