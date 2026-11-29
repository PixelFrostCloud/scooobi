import { useAdmin } from "@/store/admin";
import { useAdminAuth } from "@/store/adminAuth";
import type { LogEntry } from "./types";
export function logAdmin(a:{action:string;entity:string;entityId?:string;target?:string;details?:string;severity?:LogEntry["severity"]}){
 const s=useAdminAuth.getState().session;useAdmin.getState().addLog({by:s?.email??"system",role:s?.role??"-",action:a.action,entity:a.entity,entityId:a.entityId??"",target:a.target??"",details:a.details??a.target??"",severity:a.severity??"info"})}
