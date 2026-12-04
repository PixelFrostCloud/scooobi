import "./globals.css";import ShellGate from "@/components/ShellGate";import AuthBootstrap from "@/components/AuthBootstrap";
export const metadata={title:"Scooobi",icons:{icon:"/logo%20icon%203.png"}};
export const viewport={width:"device-width",initialScale:1,viewportFit:"cover"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><AuthBootstrap/><ShellGate>{children}</ShellGate></body></html>}
