"use client";
import { useParams } from "next/navigation";
import AdminSongDetail from "@/components/admin/AdminSongDetail";

export default function AdminSongDetailPage(){
 const {id}=useParams<{id:string}>();
 return <AdminSongDetail id={decodeURIComponent(id)}/>;
}
