"use client";
export function LineChart({values,labels,color="#1ed760",height=220,format=(n:number)=>String(Math.round(n))}:{values:number[];labels:string[];color?:string;height?:number;format?:(n:number)=>string}){
 const max=Math.max(1,...values);const top=Math.ceil(max*1.15/Math.pow(10,Math.max(0,String(Math.ceil(max)).length-1)))*Math.pow(10,Math.max(0,String(Math.ceil(max)).length-1))||max;
 const W=700,H=200,n=Math.max(1,values.length-1);const pts=values.map((v,i)=>[i/n*W,H-(v/top)*H]);
 const line=pts.map((p,i)=>(i?"L":"M")+p[0].toFixed(1)+","+p[1].toFixed(1)).join(" ");const area=line+` L${W},${H} L0,${H} Z`;
 const idx=[0,Math.floor(values.length/3),Math.floor(values.length*2/3),values.length-1].filter((v,i,a)=>a.indexOf(v)===i&&v>=0);
 return <div><div className="flex gap-3" style={{height}}><div className="flex flex-col justify-between text-[11px] text-muted text-right w-10 py-0.5">{[1,0.75,0.5,0.25,0].map(f=><span key={f}>{format(top*f)}</span>)}</div>
  <div className="flex-1 relative"><svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="w-full h-full overflow-visible" role="img" aria-label="Chart">
   {[0,0.25,0.5,0.75,1].map(f=><line key={f} x1="0" x2={W} y1={H*f} y2={H*f} stroke="rgba(255,255,255,.1)" vectorEffect="non-scaling-stroke"/>)}
   <path d={area} fill={color} fillOpacity=".12"/><path d={line} fill="none" stroke={color} strokeWidth="2" vectorEffect="non-scaling-stroke"/></svg></div></div>
  <div className="flex justify-between text-[11px] text-muted mt-2 pl-[52px]">{idx.map(i=><span key={i}>{labels[i]}</span>)}</div></div>}
export function Bars({values,height=64,color="#4aa3f0"}:{values:number[];height?:number;color?:string}){const max=Math.max(1,...values);
 return <div className="flex items-end gap-[3px]" style={{height}} role="img" aria-label="Activity">{values.map((v,i)=><span key={i} className="flex-1 rounded-t" style={{height:Math.max(2,v/max*height),background:color,opacity:v?1:.25}}/>)}</div>}
