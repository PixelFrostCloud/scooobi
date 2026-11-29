import { tracks, videos, Track, Video } from "./data";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { useVideo } from "@/store/video";
import { audioRef } from "./audioRef";
import { videoRef } from "./videoRef";

// Linked media shares one timeline. The audio file is the master clock and the
// video's own soundtrack stays muted whenever a matching audio file exists.
export const videoFor=(track:Track)=>videos.find(video=>video.linkedTrack===track.id);
export const hasLinkedAudio=(video?:Video)=>Boolean(video?.linkedTrack&&tracks.find(track=>track.id===video.linkedTrack)?.src);

export function seekLinkedMedia(videoTime:number){
 const state=useVideo.getState();const video=videos.find(item=>item.id===state.id);const el=videoRef.el;
 if(!video)return;
 const linked=Boolean(video.linkedTrack&&hasLinkedAudio(video));
 const audio=audioRef.el;
 const offset=video.offset??0;
 const videoDuration=el?.duration||state.dur||video.duration;
 const audioDuration=audio?.duration||useProgress.getState().dur;
 const target=linked
  ?Math.max(0,Number.isFinite(audioDuration)&&audioDuration>0?Math.min(videoTime,audioDuration+offset):videoTime)
  :Math.max(0,Math.min(videoTime,Math.max(0,videoDuration-0.05)));
 if(linked){
  const trackTime=Math.max(0,target-offset);
  if(audio)audio.currentTime=trackTime;
  useProgress.getState().set({pos:trackTime});
 }
 if(el)el.currentTime=Math.max(0,Math.min(target,Math.max(0,(el.duration||videoDuration)-0.05)));
 state.set({pos:target,ended:false});
}

export function syncLinkedVideoToAudio(video:Video){
 if(!hasLinkedAudio(video))return;
 const audio=audioRef.el,element=videoRef.el;
 if(!audio||!element||audio.paused||!Number.isFinite(element.duration))return;
 const target=Math.max(0,Math.min(audio.currentTime+(video.offset??0),Math.max(0,element.duration-0.08)));
 if(Math.abs(element.currentTime-target)>0.4)element.currentTime=target;
}

export function switchToVideo(track:Track,startAt?:number,mini=true){
 const video=videoFor(track);if(!video)return;
 const player=usePlayer.getState();const sameTrack=player.current===track.id;
 if(!sameTrack)player.play(track.id);
 const position=startAt??(sameTrack?(audioRef.el?.currentTime??useProgress.getState().pos):0);
 if(!sameTrack||startAt!==undefined)useProgress.getState().set({pos:position});
 const playing=sameTrack?player.playing:true;
 useVideo.getState().openLinked(video.id,{start:Math.max(0,position+(video.offset??0)),play:playing,mini});
 useVideo.getState().set({prefer:"video"});
}

export function switchToAudio(){
 const state=useVideo.getState();const video=videos.find(item=>item.id===state.id);
 if(!video?.linkedTrack)return;
 const track=tracks.find(item=>item.id===video.linkedTrack);if(!track)return;
 const player=usePlayer.getState();
 state.set({prefer:"audio"});
 // Linked audio has remained the master clock; revealing its controls should
 // not seek or restart the already-playing audio element.
 if(player.current===track.id){state.close();return}
 const position=Math.max(0,state.pos-(video.offset??0));
 const audio=audioRef.el;const shouldPlay=state.playing;
 useProgress.getState().set({pos:position});
 if(!audio||!track.src){player.set({current:track.id,playing:false});state.close();return}
 const expectedSource=new URL(track.src,window.location.href).href;
 const start=()=>{
  const element=audioRef.el;
  if(!element){useVideo.getState().close();return}
  element.currentTime=position;
  useProgress.getState().set({pos:position});
  if(shouldPlay)element.play().then(()=>usePlayer.getState().set({playing:true})).catch(()=>usePlayer.getState().set({playing:false}));
  else usePlayer.getState().set({playing:false});
  useVideo.getState().close();
 };
 if(audio.src===expectedSource&&audio.readyState>=1){
  player.set({current:track.id,playing:false});
  start();
 }else{
  audio.addEventListener("loadedmetadata",start,{once:true});
  player.set({current:track.id,playing:false});
 }
}

// Keep video mode selected as songs advance, while the audio files remain the
// only sound source for each synced creator upload.
usePlayer.subscribe((state,previous)=>{
 const videoState=useVideo.getState();
 const activeVideo=videos.find(item=>item.id===videoState.id);
 if(state.current!==previous.current&&videoState.prefer==="video"){
  const track=tracks.find(item=>item.id===state.current);const video=track&&videoFor(track);
  if(state.playing&&video)videoState.openLinked(video.id,{start:Math.max(0,video.offset??0),play:true,mini:videoState.mini});
  else if(activeVideo)videoState.close();
 }else if(!previous.playing&&state.playing&&videoState.prefer==="video"&&!activeVideo){
  const track=tracks.find(item=>item.id===state.current);const video=track&&videoFor(track);
  if(video)videoState.openLinked(video.id,{start:Math.max(0,useProgress.getState().pos+(video.offset??0)),play:true,mini:videoState.mini});
 }
 const currentVideo=videos.find(item=>item.id===useVideo.getState().id);
 if(state.playing!==previous.playing&&useVideo.getState().prefer==="video"&&hasLinkedAudio(currentVideo))
  useVideo.getState().set({playing:state.playing});
});

useVideo.subscribe((state,previous)=>{
 if(state.id===previous.id&&state.playing!==previous.playing&&state.prefer==="video"){
  const video=videos.find(item=>item.id===state.id);
  if(hasLinkedAudio(video)&&usePlayer.getState().playing!==state.playing)
   usePlayer.getState().set({playing:state.playing});
 }
});
