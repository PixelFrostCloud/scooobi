"use client";
import Modal from "./Modal";
export default function ConfirmModal({title,body,confirm,onConfirm,onClose}:{title:string;body:string;confirm:string;onConfirm:()=>void;onClose:()=>void}){
 return <Modal title={title} onClose={onClose}><p className="text-muted">{body}</p>
  <div className="flex justify-end gap-3 mt-8"><button onClick={onClose} className="font-bold text-muted hover:text-white px-4">Cancel</button><button onClick={()=>{onConfirm();onClose()}} className="bg-white text-black font-bold rounded-full px-8 py-3 hover:scale-105 transition">{confirm}</button></div></Modal>}
