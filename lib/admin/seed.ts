import type { Collections, Config, LogEntry } from "./types";

export const defaultConfig:Config={
 maintenance:false,
 maintenanceMsg:"Scooobi is undergoing scheduled maintenance. Some features may be unavailable.",
 signupsOpen:true,
 uploadsEnabled:true,
 requireApproval:true,
 streamRate:4,
 artistFee:30000,
 minPayout:20000,
 maxUploadMb:500,
};

export function seed():Collections&{config:Config;log:LogEntry[]}{
 return {
  users:[],artists:[],songs:[],videos:[],lyrics:[],reports:[],payouts:[],packages:[],
  banners:[],announcements:[],notifications:[],ads:[],collections:[],playlists:[],podcasts:[],
  promos:[],feePayments:[],team:[],config:defaultConfig,log:[],
 };
}
