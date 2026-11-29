"use client";
import { use } from "react";
import PodcastShowPage from "@/components/PodcastShowPage";
export default function Page({params}:{params:Promise<{id:string}>}){const {id}=use(params);return <PodcastShowPage id={id}/>}
