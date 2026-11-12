import ImagePlaceholder from "./ImagePlaceholder";
export default function PageHeader({color,kind,title,meta,round,image,children}:{image?:string;color:string;kind:string;title:string;meta?:string;round?:boolean;children?:React.ReactNode}){
 return <div className="flex items-end gap-6 p-6 pt-10" style={{background:`linear-gradient(${color}88,transparent)`}}>
  <ImagePlaceholder src={image} color={color} className="w-[160px] md:w-[220px] shadow-2xl" rounded={round?"rounded-full":"rounded-md"} label={kind}/>
  <div className="min-w-0"><p className="text-sm font-bold">{kind}</p><h1 className="text-4xl md:text-7xl font-extrabold my-2 break-words">{title}</h1>{meta&&<p className="text-sm text-muted">{meta}</p>}{children}</div></div>}
