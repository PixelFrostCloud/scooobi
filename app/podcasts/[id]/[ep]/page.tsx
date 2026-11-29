"use client";
import { use } from "react";
import PodcastEpisodePage from "@/components/PodcastEpisodePage";
export default function Page({params}:{params:Promise<{id:string;ep:string}>}){const {id,ep}=use(params);return <PodcastEpisodePage id={id} episodeId={ep}/>}
