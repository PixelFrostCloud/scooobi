"use client";
import { useEffect, useState } from "react";
import { getSubscriptionPlans, SubscriptionPlan } from "@/lib/api";
export function usePlans(){
 const [plans,setPlans]=useState<SubscriptionPlan[]>([]);
 const [loading,setLoading]=useState(true);const [error,setError]=useState(false);
 useEffect(()=>{let active=true;getSubscriptionPlans().then(result=>{if(active)setPlans(result.plans)}).catch(()=>{if(active)setError(true)}).finally(()=>{if(active)setLoading(false)});return()=>{active=false}},[]);
 return {plans,loading,error};
}
