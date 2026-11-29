export const money=(n:number)=>"UGX "+Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,",");
export const nf=(n:number)=>Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g,",");
export const compact=(n:number)=>n>=1e6?(n/1e6).toFixed(1)+"M":n>=1e3?(n/1e3).toFixed(1)+"K":String(Math.round(n));
