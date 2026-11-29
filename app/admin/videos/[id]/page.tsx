"use client";
import { useParams } from "next/navigation";
import AdminSongDetail from "@/components/admin/AdminSongDetail";

export default function AdminVideoDetailPage(){
 const {id}=useParams<{id:string}>();
 return <AdminSongDetail id={decodeURIComponent(id)} mode="video"/>;
}
