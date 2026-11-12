"use client";
import { useEffect } from "react";
import { usePlayer } from "@/store/player";
export default function ResponsiveDefaults(){useEffect(()=>{if(window.innerWidth<1024)usePlayer.getState().set({libCollapsed:true,rightOpen:false})},[]);return null}
