import type { Config } from "tailwindcss";
export default { content:["./app/**/*.{ts,tsx}","./components/**/*.{ts,tsx}"],
 theme:{extend:{colors:{panel:"#121212",card:"#181818",hover:"#2a2a2a",accent:"#1ed760",muted:"#b3b3b3"}}},plugins:[]} satisfies Config;
