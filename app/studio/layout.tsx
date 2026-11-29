import StudioShell from "@/components/studio/StudioShell";
export const metadata={title:"Scooobi Studio"};
export default function StudioLayout({children}:{children:React.ReactNode}){return <StudioShell>{children}</StudioShell>}
