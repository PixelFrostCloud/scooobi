import "./globals.css";import ShellGate from "@/components/ShellGate";
export const metadata={title:"Sonora"};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body><ShellGate>{children}</ShellGate></body></html>}
