"use client";
export default function Slider({value,max,onChange,label,disabled,step="any",className=""}:{value:number;max:number;onChange:(v:number)=>void;label:string;disabled?:boolean;step?:number|"any";className?:string}){
 const pct=max>0?Math.min(100,(value/max)*100):0;
 return <input type="range" aria-label={label} title={label} min={0} max={max||1} step={step} value={value} disabled={disabled} onChange={e=>onChange(+e.target.value)} className={`spot-range ${className}`} style={{"--p":pct+"%"} as React.CSSProperties}/>}
