"use client";
import { useEffect } from "react";
import { usePlayer } from "@/store/player";
export default function ResponsiveDefaults(){useEffect(()=>{const apply=()=>{if(window.innerWidth<1024){const state=usePlayer.getState();if(!state.libCollapsed||state.libExpanded||state.rightOpen)state.set({libCollapsed:true,libExpanded:false,rightOpen:false})}};apply();window.addEventListener("resize",apply);return()=>window.removeEventListener("resize",apply)},[]);return null}
