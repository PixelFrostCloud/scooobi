"use client";
import { useState } from "react";
import { useStudio } from "@/store/studio";
import Modal from "@/components/Modal";
import { input } from "./ui";
export default function FeedbackDialog({onClose}:{onClose:()=>void}){
 const send=useStudio(s=>s.sendFeedback);const [t,setT]=useState("");const [done,setDone]=useState(false);
 return <Modal title="Send feedback" onClose={onClose}>{done?<><p className="text-muted">Thanks. Your feedback was saved in this browser (demo, nothing is sent).</p><div className="flex justify-end mt-6"><button onClick={onClose} className="bg-white text-black font-bold rounded-full px-6 py-2.5">Close</button></div></>
  :<><textarea autoFocus rows={5} value={t} onChange={e=>setT(e.target.value)} placeholder="Tell us what's working and what isn't" className={input+" resize-none"}/><div className="flex justify-end mt-5"><button disabled={t.trim().length<5} onClick={()=>{send(t.trim());setDone(true)}} className="bg-white text-black font-bold rounded-full px-6 py-2.5 disabled:opacity-40">Send</button></div></>}</Modal>}
