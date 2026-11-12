import { tracks, videos, Track } from "./data";
import { usePlayer } from "@/store/player";
import { useProgress } from "@/store/progress";
import { useVideo } from "@/store/video";
import { audioRef } from "./audioRef";
/* Audio <-> video handoff (see docs/ARCHITECTURE.md)
   A song's audio and video renditions share one timeline: videoTime = audioTime + offset.
   Switching never restarts the song: the incoming element starts MUTED at the right position while the outgoing one keeps
   playing, then audibility is swapped only once the incoming element is really playing and aligned. */
export const videoFor=(t:Track)=>videos.find(v=>v.linkedTrack===t.id);
export function switchToVideo(t:Track){
 const v=videoFor(t);if(!v)return;const pos=useProgress.getState().pos;const wasPlaying=usePlayer.getState().playing;
 useVideo.getState().openLinked(v.id,{start:Math.max(0,pos+(v.offset??0)),play:wasPlaying});useVideo.getState().set({prefer:"video"})}
export function switchToAudio(){
 const vs=useVideo.getState();const v=videos.find(x=>x.id===vs.id);if(!v?.linkedTrack)return;const t=tracks.find(x=>x.id===v.linkedTrack);if(!t)return;
 const pos=Math.max(0,vs.pos-(v.offset??0));const a=audioRef.el;const wasPlaying=vs.playing;vs.set({prefer:"audio"});
 const done=()=>{usePlayer.getState().set({playing:true});useVideo.getState().close()};
 useProgress.getState().set({pos});
 if(usePlayer.getState().current!==t.id){usePlayer.getState().set({current:t.id,playing:false});
  const go=()=>{const el=audioRef.el;if(!el)return done();el.currentTime=pos;if(!wasPlaying){useVideo.getState().close();return}el.play().then(done).catch(done)};
  if(a)a.addEventListener("loadedmetadata",go,{once:true});else go();return}
 if(a&&Math.abs(a.currentTime-pos)>0.05)a.currentTime=pos;
 if(!wasPlaying){vs.close();return}
 if(a&&t.src)a.play().then(done).catch(done);else done()}
// Keep "prefer video" across tracks: next song with a video opens in video mode automatically (continuous playback).
usePlayer.subscribe((s,prev)=>{
 if(s.current!==prev.current&&s.playing&&useVideo.getState().prefer==="video"){const t=tracks.find(x=>x.id===s.current);const v=t&&videoFor(t);if(v)useVideo.getState().openLinked(v.id,{start:Math.max(0,v.offset??0),play:true})}});
