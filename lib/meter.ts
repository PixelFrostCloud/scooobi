import { useStudio } from "@/store/studio";
import { recordListenerStream, startListenerStream } from "@/lib/api";
// Tracks real playback seconds and counts a stream only after its configured threshold.
type StreamTicket={ticket:string;minimumSeconds:number};
const st={key:"",acc:0,last:-1,counted:false,sent:0,sending:false,minimumSeconds:30,ticket:"",medium:""};const tickets=new Map<string,Promise<StreamTicket>>();const pending:Record<string,{audio:number;video:number}>={};let flushed=Date.now();
function flush(){Object.entries(pending).forEach(([id,p])=>{const s=p.audio+p.video;if(s>0)useStudio.getState().addWatch(id,s,"audio");delete pending[id]});flushed=Date.now()}
export function meterTick(songId:string,t:number,medium:"audio"|"video"){
 if(st.key!==songId){if(st.key)tickets.delete(st.key);st.key=songId;st.acc=0;st.last=-1;st.counted=false;st.sent=0;st.sending=false;st.ticket="";st.minimumSeconds=30;st.medium=medium;if(/^[0-9a-f-]{36}$/i.test(songId)){const ticket=startListenerStream(songId);tickets.set(songId,ticket);void ticket.then(result=>{if(st.key===songId){st.ticket=result.ticket;st.minimumSeconds=result.minimumSeconds}}).catch((reason:unknown)=>{console.error("Unable to start listener stream tracking.",reason)})}}
 if(st.medium!==medium){st.medium=medium;st.last=-1}
 if(st.last>=0){const d=t-st.last;
  if(d>0&&d<1.5){st.acc+=d;(pending[songId]??=({audio:0,video:0}))[medium]+=d;
   if(/^[0-9a-f-]{36}$/i.test(songId)){
    if(st.ticket&&!st.sending&&st.acc>=st.minimumSeconds&&Math.floor(st.acc)-st.sent>=30){
     const playbackKey=songId;const ticket=st.ticket;const previous=st.sent;const seconds=Math.floor(st.acc)-previous;st.sent+=seconds;st.sending=true;
     void recordListenerStream(songId,ticket,Math.floor(st.acc)).catch((reason:unknown)=>{if(st.key===playbackKey)st.sent=previous;console.error("Unable to record listener stream time.",reason)}).finally(()=>{if(st.key===playbackKey)st.sending=false})
    }
   }else if(!st.counted&&st.acc>=30){st.counted=true;useStudio.getState().recordStream(songId)}
   if(Date.now()-flushed>5000)flush()}
  else if(d<-2){st.acc=0;st.counted=false;st.sent=0}}
 st.last=t}
export function meterFlush(){flush()}
