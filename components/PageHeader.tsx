import ImagePlaceholder from "./ImagePlaceholder";
export default function PageHeader({color,kind,title,meta,round,image,children,titleClassName="text-4xl md:text-7xl"}:{image?:string;color:string;kind:string;title:string;meta?:string;round?:boolean;children?:React.ReactNode;titleClassName?:string}){
 return <div className="flex items-end gap-4 p-4 pt-8 sm:gap-6 sm:p-6 sm:pt-10">
  <ImagePlaceholder src={image} color={color} className="w-28 shrink-0 shadow-2xl sm:w-40 md:w-[220px]" rounded={round?"rounded-full":"rounded-md"} label={kind}/>
  <div className="min-w-0"><p className="text-sm font-bold">{kind}</p><h1 className={`${titleClassName} text-balance font-extrabold my-2 break-words`}>{title}</h1>{meta&&<p className="text-sm text-muted">{meta}</p>}{children}</div></div>}
