"use client";
import { useParams } from "next/navigation";
import AdminSongDetail from "@/components/admin/AdminSongDetail";

export default function AdminLyricsDetailPage(){
 const {id}=useParams<{id:string}>();
 return <AdminSongDetail id={decodeURIComponent(id)} mode="lyrics"/>;
}
