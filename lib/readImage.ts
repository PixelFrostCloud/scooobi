// Resizes a chosen image to a small JPEG data URL so it fits in localStorage.
export function readImage(file:File,max=400):Promise<string>{
 return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const img=new Image();
  img.onload=()=>{const k=Math.min(1,max/Math.max(img.width,img.height));const c=document.createElement("canvas");c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);const x=c.getContext("2d");
   if(!x){URL.revokeObjectURL(url);rej(new Error("canvas"));return}x.drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL("image/jpeg",0.8))};
  img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("load"))};img.src=url})}
