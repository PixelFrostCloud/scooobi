"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
// DEMO ONLY: no payments. Card details are never stored.
export const usePlan=create<{plan:string;setPlan:(p:string)=>void}>()(persist(set=>({plan:"Free",setPlan:plan=>set({plan})}),{name:"sonora-plan"}));
