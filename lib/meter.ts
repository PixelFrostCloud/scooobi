import { useStudio } from "@/store/studio";
// Counts a stream after 30 seconds of listening/watching a studio song. The same counter is used for audio and video,
// so switching between them mid-song never double counts and never restarts the count.
const st={key:"",acc:0,last:-1,counted:false,medium:""};const pending:Record<string,{audio:number;video:number}>={};let flushed=Date.now();
function flush(){Object.entries(pending).forEach(([id,p])=>{const s=p.audio+p.video;if(s>0)useStudio.getState().addWatch(id,s,"audio");delete pending[id]});flushed=Date.now()}
export function meterTick(songId:string,t:number,medium:"audio"|"video"){
 if(st.key!==songId){st.key=songId;st.acc=0;st.last=-1;st.counted=false;st.medium=medium}
 if(st.medium!==medium){st.medium=medium;st.last=-1}
 if(st.last>=0){const d=t-st.last;
  if(d>0&&d<1.5){st.acc+=d;(pending[songId]??=({audio:0,video:0}))[medium]+=d;
   if(!st.counted&&st.acc>=30){st.counted=true;useStudio.getState().recordStream(songId)}
   if(Date.now()-flushed>5000)flush()}
  else if(d<-2){st.acc=0;st.counted=false}}
 st.last=t}
export function meterFlush(){flush()}
