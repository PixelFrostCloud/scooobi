"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { EMPTY_ENTITLEMENTS, normalizeEntitlements, type PlanEntitlements } from "@/lib/entitlements";
type PlanState = {
 plan:string;
 expiresAt:string|null;
 entitlements:PlanEntitlements;
 creatorActive:boolean;
 setPlan:(plan:string)=>void;
 setSubscription:(plan:string,expiresAt:string|null,entitlements?:Partial<PlanEntitlements>)=>void;
 setCreatorActive:(active:boolean)=>void;
};

export const usePlan=create<PlanState>()(persist(set=>({
 plan:"Free",
 expiresAt:null,
 entitlements:EMPTY_ENTITLEMENTS,
 creatorActive:false,
 setPlan:plan=>set({plan}),
 setSubscription:(plan,expiresAt,entitlements)=>set({plan,expiresAt,entitlements:normalizeEntitlements(entitlements)}),
 setCreatorActive:creatorActive=>set({creatorActive}),
}),{name:"sonora-plan"}));
