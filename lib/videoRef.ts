export const videoRef:{el:HTMLVideoElement|null;box:HTMLDivElement|null}={el:null,box:null};
export function toggleFs(){const b=videoRef.box;if(!b)return;if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});else b.requestFullscreen?.().catch(()=>{})}
