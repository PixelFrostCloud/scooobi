"use client";
import { usePathname } from "next/navigation";
import AppShell from "./AppShell";
import CookieBanner from "./CookieBanner";
const BARE=["/login","/signup","/forgot-password","/reset-password","/verify-email","/welcome","/about","/onboarding"];
export default function ShellGate({children}:{children:React.ReactNode}){
 const p=usePathname();return <>{BARE.includes(p)||p.startsWith("/studio")||p.startsWith("/admin")?<div className="app-viewport overflow-y-auto scroll bg-[#111]">{children}</div>:<AppShell>{children}</AppShell>}<CookieBanner/></>}
