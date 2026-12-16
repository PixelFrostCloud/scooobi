import type { Announcement, EPlaylist, Pkg, Promo, Banner, Collection, Report, Notif, AdCampaign as AdminAdCampaign } from "@/lib/admin/types";
import type { PlanEntitlements } from "@/lib/entitlements";

const API_BASE = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api").replace(/\/$/, "");
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1"]);
function apiBase() {
  if (typeof window === "undefined") return API_BASE;
  const url = new URL(API_BASE, window.location.origin);
  if (LOCAL_HOSTS.has(window.location.hostname) && LOCAL_HOSTS.has(url.hostname)) {
    url.hostname = window.location.hostname;
  }
  return url.toString().replace(/\/$/, "");
}
export const getMediaUrl=(path:string)=>{
  if(/^https?:\/\//i.test(path))return path;
  const origin=API_BASE.replace(/\/api$/,""),clean=path.replace(/^\/+/,"");
  if(clean.startsWith("api/"))return `${origin}/${clean}`;
  return clean.startsWith("media/")?`${origin}/${clean}`:`${origin}/media/${clean}`;
};
export const DJANGO_ADMIN_BASE = (process.env.NEXT_PUBLIC_DJANGO_ADMIN_URL ?? "http://localhost:8000/admin").replace(/\/$/, "");

export type ApiUser = {
  id: number;
  email: string;
  username: string;
  display_name: string;
  is_staff: boolean;
  is_superuser: boolean;
  admin_role: "super" | "moderator" | "finance" | "support" | "content" | null;
};

export type AdminAccount = {
  id: number;
  email: string;
  username: string;
  display_name: string;
  is_active: boolean;
  is_staff: boolean;
  is_superuser: boolean;
  date_joined: string | null;
  last_login: string | null;
  date_of_birth: string | null;
  bio: string;
  country: string;
  account_type: "listener" | "creator";
  streams: number;
};

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function csrfToken() {
  let response: Response;
  try {
    response = await fetch(`${apiBase()}/auth/csrf/`, { credentials: "include" });
  } catch {
    throw new ApiError("Can't connect to Scooobi. Check your internet connection and try again.", 0);
  }
  if (!response.ok) throw new ApiError("Could not start a secure session with Scooobi.", response.status);
  const payload: unknown = await response.json().catch(() => null);
  if (
    typeof payload !== "object" ||
    payload === null ||
    !("csrf" in payload) ||
    typeof payload.csrf !== "string" ||
    !payload.csrf
  ) {
    throw new ApiError("A secure session could not be started. Refresh the page and try again.", response.status);
  }
  return payload.csrf;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  const headers = new Headers(init?.headers);
  if (init?.body && !(init.body instanceof FormData)) headers.set("Content-Type", "application/json");
  try {
    response = await fetch(`${apiBase()}${path}`, {
      ...init,
      credentials: "include",
      headers,
    });
  } catch {
    throw new ApiError("Can't connect to Scooobi. Check your internet connection and try again.", 0);
  }

  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new ApiError(payload.error ?? "The request could not be completed.", response.status);
  return payload as T;
}

async function post<T>(path: string, body?: unknown): Promise<T> {
  const token = await csrfToken();
  return request<T>(path, {
    method: "POST",
    headers: { "X-CSRFToken": token },
    body: JSON.stringify(body ?? {}),
  });
}

export async function getCurrentUser() {
  return request<{ authenticated: boolean; user: ApiUser | null }>("/auth/me/");
}

export async function login(input: { identifier: string; password: string; rememberMe: boolean }) {
  return post<{ authenticated: true; user: ApiUser }>("/auth/login/", {
    identifier: input.identifier,
    password: input.password,
    remember_me: input.rememberMe,
  });
}

export async function register(input: {
  email: string;
  password: string;
  display_name: string;
  date_of_birth: string;
  country: string;
}) {
  return post<{ authenticated: true; user: ApiUser }>("/auth/register/", input);
}

export async function logout() {
  return post<{ authenticated: false; user: null }>("/auth/logout/");
}

export async function updateProfile(displayName: string) {
  return post<{ authenticated: true; user: ApiUser }>("/auth/profile/", { display_name: displayName });
}

export type AccountSnapshot = {
  profile: { display_name:string; email:string; username:string; date_of_birth:string; country:string; bio:string };
  preferences: {
    private_session:boolean; share_activity:boolean; email_news:boolean; email_recommendations:boolean;
    release_notifications:boolean; autoplay:boolean; allow_explicit:boolean; fade_duration:number;
  };
  account_type:"listener"|"creator"; creator_status:string|null; plan:string; plan_code:string; plan_expires_at:string|null; entitlements:PlanEntitlements;
};
export async function getAccountSnapshot(){return request<AccountSnapshot>("/account/")}
export async function saveAccountProfile(input:{display_name:string;date_of_birth:string;country:string;bio:string}){return post<AccountSnapshot>("/account/profile/",input)}
export async function saveAccountPreference(input:Partial<AccountSnapshot["preferences"]>){return post<AccountSnapshot>("/account/preferences/",input)}
export async function setAccountType(account_type:"listener"|"creator"){return post<AccountSnapshot>("/account/type/",{account_type})}
export async function changeAccountPassword(current_password:string,new_password:string){return post<{success:boolean}>("/account/password/",{current_password,new_password})}
export async function redeemAccountCode(code:string){return post<AccountSnapshot&{message:string}>("/account/redeem/",{code})}
export type SubscriptionPlan={id:string;name:string;amount:number;currency:string;period_days:number;period:string;features:string[];entitlements:PlanEntitlements};
export type BillingMethod={id:"iotec"|"flutterwave";name:string;provider:string;enabled:boolean;reason:string};
export async function getSubscriptionPlans(){return request<{plans:SubscriptionPlan[]}>("/billing/plans/")}
export async function getBillingMethods(plan:string,country:string){return request<{methods:BillingMethod[];country:string;currency:string}>(`/billing/methods/?plan=${encodeURIComponent(plan)}&country=${encodeURIComponent(country)}`)}
export type BillingQuote={plan:string;currency:string;subtotal:number;discount:number;amount:number;code:string};
export async function getBillingQuote(plan:string,code=""){return request<BillingQuote>(`/billing/quote/?plan=${encodeURIComponent(plan)}&code=${encodeURIComponent(code)}`)}
export async function startBillingCheckout(input:{plan:string;country:string;provider:string;phone?:string;promo_code?:string}){return post<{reference:string;status:string;message?:string;checkout_url?:string;provider:string}>("/billing/checkout/",input)}
export async function getBillingPaymentStatus(reference:string,transaction_id?:string){return post<{reference:string;status:"pending"|"success"|"failed"|"cancelled";message:string;plan:string;expires_at:string|null;entitlements:PlanEntitlements}>(`/billing/payments/${encodeURIComponent(reference)}/status/`,{transaction_id})}

export type AdCampaign={id:string;title:string;advertiser:string;body:string;audioUrl:string;imageUrl:string;destinationUrl:string;intervalTracks:number};
export async function getAdCampaigns(){return request<{campaigns:AdCampaign[]}>("/ads/")}

export async function adminLogin(input: { identifier: string; password: string }) {
  return post<{ authenticated: true; user: ApiUser }>("/auth/admin/login/", input);
}

export async function getCurrentAdmin() {
  return request<{ authenticated: boolean; user: ApiUser | null }>("/auth/admin/me/");
}

export async function adminLogout() {
  return post<{ authenticated: false; user: null }>("/auth/admin/logout/");
}

export type AdminTeamMember = {
  id: number;
  email: string;
  username: string;
  display_name: string;
  role: ApiUser["admin_role"];
  is_active: boolean;
  is_superuser: boolean;
  last_login: string | null;
};

export async function getAdminTeam(eligible = false) {
  return request<{ members: AdminTeamMember[] }>(`/admin/team/${eligible ? "?eligible=1" : ""}`);
}

export async function updateAdminTeamMember(
  id: number,
  input: { role: Exclude<ApiUser["admin_role"], "super" | null> | null; is_active?: boolean },
) {
  return post<{ member: AdminTeamMember }>(`/admin/team/${id}/`, input);
}

export async function getAdminUsers() {
  return request<{ users: AdminAccount[] }>("/admin/users/");
}

export async function getAdminUser(id: number) {
  return request<{ user: AdminAccount }>(`/admin/users/${id}/`);
}

export async function setAdminUserActive(id: number, isActive: boolean) {
  const token = await csrfToken();
  return request<{ user: AdminAccount }>(`/admin/users/${id}/status/`, {
    method: "POST",
    headers: { "X-CSRFToken": token },
    body: JSON.stringify({ is_active: isActive }),
  });
}

export function closeAdminSessionOnPageHide() {
  const rawToken = document.cookie.split(";").map((part) => part.trim()).find((part) => part.startsWith("csrftoken="));
  if (!rawToken) return;
  const token = decodeURIComponent(rawToken.slice("csrftoken=".length));
  const headers = new Headers({ "X-CSRFToken": token, "Content-Type": "application/json" });
  void fetch(`${apiBase()}/auth/admin/logout/`, {
    method: "POST",
    credentials: "include",
    keepalive: true,
    headers,
    body: "{}",
  }).catch(() => undefined);
}

export async function getApiHealth() {
  return request<{ status: string; service: string }>("/health/");
}

export type CreatorIdentityStatus = "required" | "pending" | "approved" | "rejected";
export type StudioCreator = { id:number; artistName:string; bio:string; country:string; fullName:string; contactEmail:string; phone:string; address:string; city:string; postalCode:string; taxId:string; payout:string; feePaidAt:number|null; verified:boolean; avatarId:string|null; bannerId:string|null; radioOn:boolean; radioTitle:string; radioDesc:string; links:{instagram:string;x:string;youtube:string;website:string}; status:string; identityStatus:CreatorIdentityStatus; identityReviewNote:string; identitySubmittedAt:string|null; payment:{provider:string;method:string;amount:number;reference:string;status:string} };
export type StudioRecordLabel={id:number;name:string;legalName:string;registrationNumber:string;taxId:string;country:string;address:string;city:string;postalCode:string;email:string;phone:string;website:string;description:string;logoId:string|null;active:boolean};
export type StudioSplitInvitation = {
  id:string; songId:string; songTitle:string; owner:string; role:string; percentage:number; version:number; created:string;
  participants:{id:string;name:string;role:string;percentage:number}[];
};
export type StudioSplitEarning = {songId:string;title:string;streams:number;earnedUgx:number;last30DaysUgx:number};
export type StudioSnapshot = { creator: null | StudioCreator; songs?: any[]; albums?:any[]; payouts?:any[]; earnedUgx?:number; availableUgx?:number; splitInvitations?:StudioSplitInvitation[]; splitEarnings?:StudioSplitEarning[]; stats?:Record<string,Record<string,{streams:number;watchSec:number;shares:number;likes:number}>>; feeUgx:number; rateUgx?:number; minPayoutUgx?:number; minStreamSeconds?:number; uploadsEnabled?:boolean; requireReview?:boolean };
export async function getStudioSnapshot(){ return request<StudioSnapshot>("/studio/me/"); }
export type StudioPaymentMethod={id:"mtn_momo"|"airtel_money"|"card";name:string;provider:string;enabled:boolean;reason:string};
export async function getStudioPaymentMethods(){ return request<{methods:StudioPaymentMethod[]}>("/studio/payment-methods/"); }
export async function registerCreator(input:{artist_name:string;country:string;method:string;payout_number:string;identity_document:File}) {
  const token=await csrfToken();const form=new FormData();
  for(const [key,value] of Object.entries(input))form.set(key,value);
  return request<{reference:string;status:string;message?:string;checkout_url?:string;provider:string}>("/studio/register/",{method:"POST",headers:{"X-CSRFToken":token},body:form});
}
export async function getCreatorPaymentStatus(reference:string,transactionId=""){return post<{reference:string;status:string;message?:string;creator:StudioCreator|null}>(`/studio/register/status/${encodeURIComponent(reference)}/`,{transaction_id:transactionId})}
export async function submitCreatorIdentity(identityDocument:File) {
  const token=await csrfToken();const form=new FormData();form.set("identity_document",identityDocument);
  return request<{creator:NonNullable<StudioSnapshot["creator"]>}>("/studio/identity/",{method:"POST",headers:{"X-CSRFToken":token},body:form});
}
export async function updateStudioProfile(profile:Record<string,unknown>){return post<{creator:NonNullable<StudioSnapshot["creator"]>}>("/studio/profile/",profile)}
export async function getStudioRecordLabel(){return request<{label:StudioRecordLabel|null}>("/studio/label/")}
export async function saveStudioRecordLabel(label:Record<string,unknown>){return post<{label:StudioRecordLabel}>("/studio/label/",label)}
export async function uploadStudioRecordLabelLogo(file?:File){
  const token=await csrfToken();const form=new FormData();if(file)form.set("file",file);else form.set("remove","1");
  return request<{label:StudioRecordLabel}>("/studio/label/logo/",{method:"POST",headers:{"X-CSRFToken":token},body:form});
}
export async function uploadStudioProfileMedia(kind:"avatar"|"banner",file?:File){const token=await csrfToken();const form=new FormData();if(file)form.set("file",file);else form.set("remove","1");return request<{creator:NonNullable<StudioSnapshot["creator"]>}>(`/studio/profile/media/${kind}/`,{method:"POST",headers:{"X-CSRFToken":token},body:form})}
export async function uploadStudioMedia(input:{title:string;file:File;kind:"audio"|"video";duration:number}) {
  const token=await csrfToken();const form=new FormData();form.set("title",input.title);form.set(input.kind,input.file);form.set("duration",String(input.duration));
  return request<{song:any}>("/studio/uploads/",{method:"POST",headers:{"X-CSRFToken":token},body:form});
}
export async function attachStudioMedia(id:string,input:{file:File;kind:"audio"|"video"|"cover";duration?:number}){
  const token=await csrfToken();const form=new FormData();form.set("kind",input.kind);form.set("file",input.file);form.set("duration",String(input.duration??0));
  return request<{song:any}>(`/studio/songs/${id}/media/`,{method:"POST",headers:{"X-CSRFToken":token},body:form});
}
export async function removeStudioMedia(id:string,kind:"audio"|"video"|"cover"){
  const token=await csrfToken();const form=new FormData();form.set("kind",kind);form.set("remove","1");
  return request<{song:any}>(`/studio/songs/${id}/media/`,{method:"POST",headers:{"X-CSRFToken":token},body:form});
}
export async function updateStudioSong(id:string,song:Record<string,unknown>){return post<{song:any}>(`/studio/songs/${id}/`,song)}
export async function proposeStudioSongSplits(id:string,splits:Record<string,unknown>[]){return post<{song:any;agreement:{version:number;status:string;effectiveFrom:string|null}}>(`/studio/songs/${id}/splits/`,{splits})}
export async function respondToStudioSplitInvitation(id:string,response:"accept"|"decline"){return post<{agreementStatus:string;effectiveFrom:string|null}>(`/studio/splits/${id}/respond/`,{response})}
export async function deleteStudioSong(id:string){return post<{deleted:boolean}>(`/studio/songs/${id}/delete/`,{})}
export async function saveStudioAlbum(id:string|null,album:Record<string,unknown>){return post<{album:any}>(id?`/studio/albums/${id}/`:"/studio/albums/",album)}
export async function deleteStudioAlbum(id:string){return post<{deleted:boolean}>(`/studio/albums/${id}/delete/`,{})}
export async function submitStudioSong(id:string,visibility:string,publishAt=""){return post<{song:any}>(`/studio/songs/${id}/submit/`,{visibility,publishAt})}
export type PodcastEpisode={id:string;title:string;description:string;audioId:string|null;duration:number;releaseDate:string;saved?:boolean;reviewStatus?:"draft"|"pending"|"approved"|"rejected";reviewNote?:string;submittedAt?:string|null};
export type PodcastShow={id:string;title:string;description:string;category:string;language:string;explicit:boolean;coverId:string|null;creatorName:string;episodes:PodcastEpisode[];following?:boolean;reviewStatus?:"draft"|"pending"|"approved"|"rejected";reviewNote?:string;submittedAt?:string|null;artist?:string;email?:string};
export async function getStudioPodcasts(){return request<{shows:PodcastShow[]}>("/studio/podcasts/")}
export async function saveStudioPodcastShow(input:{id?:string;title:string;description:string;category:string;language:string;explicit:boolean;cover?:File}){
  const token=await csrfToken();const form=new FormData();
  form.set("title",input.title);form.set("description",input.description);form.set("category",input.category);form.set("language",input.language);form.set("explicit",String(input.explicit));
  if(input.cover)form.set("cover",input.cover);
  const path=input.id?`/studio/podcasts/shows/${encodeURIComponent(input.id)}/`:"/studio/podcasts/shows/";
  return request<{show:PodcastShow}>(path,{method:"POST",headers:{"X-CSRFToken":token},body:form});
}
export async function submitStudioPodcastShow(id:string){return post<{show:PodcastShow}>(`/studio/podcasts/shows/${encodeURIComponent(id)}/submit/`,{})}
export async function saveStudioPodcastEpisode(showId:string,input:{id?:string;title:string;description:string;duration:number;releaseDate:string;audio?:File}){
  const token=await csrfToken();const form=new FormData();form.set("title",input.title);form.set("description",input.description);form.set("duration",String(input.duration));form.set("releaseDate",input.releaseDate);
  if(input.audio)form.set("audio",input.audio);
  const base=`/studio/podcasts/shows/${encodeURIComponent(showId)}/episodes/`;
  return request<{episode:PodcastEpisode}>(input.id?`${base}${encodeURIComponent(input.id)}/`:base,{method:"POST",headers:{"X-CSRFToken":token},body:form});
}
export async function submitStudioPodcastEpisode(showId:string,episodeId:string){return post<{episode:PodcastEpisode}>(`/studio/podcasts/shows/${encodeURIComponent(showId)}/episodes/${encodeURIComponent(episodeId)}/submit/`,{})}
export async function getListenerPodcasts(){return request<{shows:PodcastShow[]}>("/listener/podcasts/")}
export async function getListenerPodcast(id:string){return request<{show:PodcastShow}>(`/listener/podcasts/${encodeURIComponent(id)}/`)}
export async function setListenerPodcastFollow(id:string,following:boolean){return post<{following:boolean}>(`/listener/podcasts/${encodeURIComponent(id)}/follow/`,{following})}
export async function setListenerPodcastEpisodeSaved(id:string,saved:boolean){return post<{saved:boolean}>(`/listener/podcast-episodes/${encodeURIComponent(id)}/save/`,{saved})}
export type ListenerCatalogSong={
  id:string;title:string;artist:string;artistId:number;album:string;albumId:string|null;duration:number;videoDuration:number;
  audioId:string|null;videoId:string|null;coverId:string|null;offset:number;explicit:boolean;desc:string;releaseDate:string;listeners:number;plays:number;mediaType:"audio"|"video"|"audio_video";genre:string;
  albumInfo:{kind:string;description:string;releaseDate:string;coverId:string|null;label:string;stats:{plays:number;listeners:number;likes:number;saves:number}}|null;
  lyrics:{t:number|null;l:string}[];credits:{name:string;role:string}[];albumCredits:{name:string;role:string}[];
  artistInfo:{id:number;bio:string;avatarId:string|null;bannerId:string|null;verified:boolean;monthlyListeners:number;followers:number;isFollowing:boolean;
    links:{instagram:string;x:string;youtube:string;website:string}};
};
export type ListenerArtistProfile={
  artist:{id:number;name:string};
  profile:ListenerCatalogSong["artistInfo"];
};
export async function getListenerCatalog(){return request<{songs:ListenerCatalogSong[]}>("/listener/catalog/")}
export async function getListenerArtistProfile(routeId:string){
  return request<ListenerArtistProfile>(`/listener/artists/${encodeURIComponent(routeId)}/`);
}
export type ListenerTop100Song={id:string;title:string;artist:string;genre:string;country:string;album:string;duration:number;coverId:string|null;streams:number;listeners:number;rank:number};
export async function getListenerTop100(input:{period:"week"|"month";country?:string;genre?:string}) {
  const params=new URLSearchParams({period:input.period});
  if(input.country)params.set("country",input.country);
  if(input.genre)params.set("genre",input.genre);
  return request<{period:"week"|"month";days:number;country:string;genre:string;countries:string[];genres:string[];songs:ListenerTop100Song[]}>(`/listener/top-100/?${params}`);
}
export type ListenerPopularArtist={id:number;routeId:string;name:string;imageId:string|null;streams:number};
export async function getListenerPopularArtists(period:"day"|"week"|"month"){
  return request<{period:"day"|"week"|"month";days:number;artists:ListenerPopularArtist[]}>(
    `/listener/popular-artists/?period=${period}`,
  );
}
export type ListenerLibraryArtist={id:number;routeId:string;name:string;imageId:string|null;createdAt:string};
export type ListenerLibraryAlbum={id:string;routeId:string;name:string;artist:string;artistRouteId:string;imageId:string|null;createdAt:string};
export type ListenerRecentTrack={id:string;title:string;artist:string;artistRouteId:string;imageId:string|null;createdAt:string;playCount?:number};
export type ListenerRecentSearch={kind:"query"|"song"|"artist";id:string;name:string;artist:string;artistRouteId:string;imageId:string|null;query?:string;createdAt:string};
export type ListenerRecommendedSong={id:string;title:string;artist:string;artistRouteId:string;imageId:string|null;createdAt:string;reason?:string};
export type ListenerRecommendedArtist={id:number;routeId:string;name:string;imageId:string|null;reason?:string};
export type ListenerLibrarySnapshot={
  artists:ListenerLibraryArtist[];albums:ListenerLibraryAlbum[];likedTrackIds:string[];
  followedPodcastIds:string[];savedPodcastEpisodeIds:string[];
  recentlyPlayed:ListenerRecentTrack[];recentSearches:ListenerRecentSearch[];
  recentVideos:(ListenerRecentTrack&{videoId:string;playCount:number})[];
  recommendations:{songs:ListenerRecommendedSong[];artists:ListenerRecommendedArtist[]};
};
export async function getListenerLibrary(){return request<ListenerLibrarySnapshot>("/listener/library/")}
export type ListenerNotification={id:number;kind:"release"|"admin";title:string;body:string;targetUrl:string;imageId:string|null;createdAt:string;readAt:string|null};
export type ListenerNotificationFeed={notifications:ListenerNotification[];unreadCount:number};
export async function getListenerNotifications(){return request<ListenerNotificationFeed>("/listener/notifications/")}
export async function setListenerNotificationRead(id:number,read:boolean){
  return post<{notification:ListenerNotification;unreadCount:number}>(`/listener/notifications/${id}/read/`,{read});
}
export async function markAllListenerNotificationsRead(){
  return post<{unreadCount:number}>("/listener/notifications/read-all/",{});
}
export async function dismissListenerNotification(id:number){
  return post<{dismissed:boolean;unreadCount:number}>(`/listener/notifications/${id}/dismiss/`,{});
}
export async function clearListenerNotifications(){
  return post<{cleared:boolean;unreadCount:number}>("/listener/notifications/clear/",{});
}
export type ListenerReportReason="copyright"|"harmful"|"misleading"|"other";
export async function reportListenerSong(id:string,reason:ListenerReportReason,detail:string){
  return post<{submitted:boolean;report_id:string}>(`/listener/songs/${encodeURIComponent(id)}/report/`,{reason,detail});
}
export type ListenerCatalogSearchSong={id:string;title:string;artist:string;artistId:number;artistRouteId:string;album:string;albumRouteId:string|null;duration:number;explicit:boolean;imageId:string|null};
export type ListenerCatalogSearchArtist={id:number;routeId:string;name:string;imageId:string|null};
export type ListenerCatalogSearchAlbum={id:string;routeId:string;name:string;artist:string;artistRouteId:string;imageId:string|null};
export type ListenerCatalogSearchPlaylist={id:string;name:string;desc:string;kind:string;color:string;ownerName:string};
export type ListenerCatalogSearchResponse={
  query:string;cacheHit:boolean;songs:ListenerCatalogSearchSong[];artists:ListenerCatalogSearchArtist[];
  albums:ListenerCatalogSearchAlbum[];playlists:ListenerCatalogSearchPlaylist[];
};
export async function searchListenerCatalog(query:string){return request<ListenerCatalogSearchResponse>(`/listener/search/?q=${encodeURIComponent(query)}`)}
export type ListenerSocialUser = { id:number; displayName:string };
export type ListenerActivityItem = {
  id:string;
  listener:ListenerSocialUser;
  track:{id:string;title:string;artist:string;artistRouteId:string;imageId:string|null;playedAt:string};
};
export type ListenerFriendActivityResponse = {
  activity:ListenerActivityItem[];
  following:ListenerSocialUser[];
  people:Array<ListenerSocialUser&{following:boolean}>;
};
export async function getListenerFriendActivity(query=""){
  const suffix=query?`?q=${encodeURIComponent(query)}`:"";
  return request<ListenerFriendActivityResponse>(`/listener/friend-activity/${suffix}`);
}
export async function followListenerUser(id:number,following:boolean){
  return post<{following:boolean}>(`/listener/users/${id}/follow/`,{following});
}
export async function getListenerUserProfile(id:number){
  return request<{user:ListenerSocialUser;following:boolean;activity:ListenerActivityItem[]}>(`/listener/users/${id}/`);
}
export async function saveListenerAlbum(id:string,saved:boolean){return post<{saved:boolean}>(`/library/albums/${encodeURIComponent(id)}/save/`,{saved})}
export async function recordListenerSearch(input:{query:string;kind:"query"|"song"|"artist";targetId?:string}){return post<{recorded:boolean;privateSession:boolean}>("/listener/searches/",input)}
export async function clearListenerSearches(){return post<{cleared:boolean}>("/listener/searches/clear/",{})}
export async function recordListenerVideoPlay(id:string){return post<{recorded:boolean;privateSession:boolean}>(`/listener/songs/${encodeURIComponent(id)}/video-play/`,{})}
export type ListenerStation={id:string;creatorId:number;name:string;artistName:string;description:string;avatarId:string|null;fallbackImageId:string|null;trackIds:string[]};
export async function getListenerStations(){return request<{stations:ListenerStation[]}>("/listener/stations/")}
export type ListenerMix={id:string;key:string;name:string;genre:string;description:string;color:string;trackIds:string[];artists:string[];generatedAt:string};
export async function getListenerMixes(){return request<{mixes:ListenerMix[]}>("/listener/mixes/")}
export async function refreshListenerMixes(){return post<{mixes:ListenerMix[]}>("/listener/mixes/refresh/",{})}
export async function recordListenerSongSignal(id:string,signal:{action:"play"}|{action:"like";liked:boolean}){return post<{recorded:boolean;privateSession:boolean;mixes:ListenerMix[]}>(`/listener/songs/${encodeURIComponent(id)}/signal/`,signal)}
export async function followListenerArtist(id:number,following:boolean){return post<{following:boolean;followers:number}>(`/listener/artists/${id}/follow/`,{following})}
export type RemotePlaylist={id:string;clientId:string;name:string;desc:string;kind:string;public:boolean;visibility:string;reviewNote:string;color:string;imageId:string|null;tracks:string[];folderId:string|null;crossfadeSeconds:number;deleted:boolean;updatedAt:string;collaborators:number;canEdit?:boolean;canDelete?:boolean;ownerEmail?:string;ownerName?:string;createdAt?:string};
export async function getListenerPlaylists(includeDeleted=false){return request<{playlists:RemotePlaylist[]}>(`/library/playlists/${includeDeleted?"?include_deleted=1":""}`)}
export async function getListenerPlaylist(id:string){return request<{playlist:RemotePlaylist}>(`/library/playlists/${encodeURIComponent(id)}/`)}
export async function getPublicPlaylists(){return request<{playlists:RemotePlaylist[]}>("/library/public-playlists/")}
export async function getRecommendedPublicPlaylists(){return request<{playlists:RemotePlaylist[];personalized:boolean}>("/listener/recommended-playlists/")}
export async function createListenerPlaylist(input:{client_id:string;name:string;desc:string;kind:string;public:boolean;color:string;folder_id?:string|null;track_ids?:string[]}){return post<{playlist:RemotePlaylist}>("/library/playlists/create/",input)}
export async function updateListenerPlaylist(id:string,input:Record<string,unknown>){return post<{playlist:RemotePlaylist}>(`/library/playlists/${encodeURIComponent(id)}/update/`,input)}
export async function uploadListenerPlaylistCover(id:string,file?:File){const token=await csrfToken();const form=new FormData();if(file)form.set("cover",file);else form.set("remove","1");return request<{playlist:RemotePlaylist}>(`/library/playlists/${encodeURIComponent(id)}/cover/`,{method:"POST",headers:{"X-CSRFToken":token},body:form})}
export async function deleteListenerPlaylist(id:string){return post<{deleted:boolean}>(`/library/playlists/${encodeURIComponent(id)}/delete/`,{})}
export async function restoreListenerPlaylist(id:string){return post<{playlist:RemotePlaylist}>(`/library/playlists/${encodeURIComponent(id)}/restore/`,{})}
export async function purgeListenerPlaylist(id:string){return post<{deleted:boolean}>(`/library/playlists/${encodeURIComponent(id)}/purge/`,{})}
export async function getBlendInvite(id:string){return post<{token:string;max_uses:number;use_count:number;playlist:RemotePlaylist}>(`/library/playlists/${encodeURIComponent(id)}/blend-invite/`,{})}
export async function getBlendInviteDetails(token:string){return request<{invite:{token:string;playlist:RemotePlaylist;created_by:string}}>(`/library/blend-invites/${encodeURIComponent(token)}/`)}
export async function joinBlendInvite(token:string){return post<{playlist:RemotePlaylist;joined:boolean}>(`/library/blend-invites/${encodeURIComponent(token)}/join/`,{})}
export async function startListenerStream(id:string){return post<{ticket:string;minimumSeconds:number}>(`/listener/songs/${id}/stream/start/`,{})}
export async function recordListenerStream(id:string,ticket:string,listenedSeconds:number){return post<{counted:boolean;minimumSeconds:number;rateUgx:number}>(`/listener/songs/${id}/stream/`,{ticket,listened_seconds:listenedSeconds})}
export type AdminCreator={
  id:number;userId:number;name:string;email:string;status:"active"|"review"|"suspended";created:string;
  payment:string;feePaid:boolean;payout:string;songs:number;streams:number;followers:number;genre:string;
  country:string;identityStatus:CreatorIdentityStatus;identitySubmittedAt:string|null;hasIdentityDocument:boolean;
  fullName:string;contactEmail:string;phone:string;address:string;city:string;postalCode:string;taxId:string;
  labelName:string;labelLegalName:string;labelRegistrationNumber:string;labelTaxId:string;labelCountry:string;
  labelAddress:string;labelCity:string;labelPostalCode:string;labelEmail:string;labelPhone:string;
  labelWebsite:string;labelDescription:string;labelLogoId:string|null;labelActive:boolean;
};
export type AdminCreatorPayment={reference:string;email:string;amount:number;method:string;status:"succeeded"|"failed"|"refunded";provider:string;created:string};
export type AdminCreatorPayout={id:string;creator:string;email:string;amount:number;number:string;status:"pending"|"approved"|"paid"|"held"|"rejected";created:string;note:string};
export type AdminPlatformActivity={id:number;kind:string;actor:string;description:string;target:string;targetType:string;targetId:string;created:string;metadata:{changes?:Array<{field:string;from?:unknown;to?:unknown}>;[key:string]:unknown}};
export type AdminCreatorData={creators:AdminCreator[];payments:AdminCreatorPayment[];payouts:AdminCreatorPayout[];queue:AdminStudioSong[];playlistQueue:RemotePlaylist[];activities:AdminPlatformActivity[];settings:{fee:number;rate:number;minPayout:number;requireReview:boolean;uploadsEnabled:boolean;signupsOpen:boolean;maxUploadMb:number;extraConfig:Record<string,unknown>}};
export async function getAdminCreatorData(){return request<AdminCreatorData>("/admin/creator-data/")}
export type AdminManagedRecord={id:string;[key:string]:unknown};
export type AdminManagedCategory="playlists"|"collections"|"reports"|"packages"|"banners"|"announcements"|"notifications"|"ads"|"promos"|"notes";
export type AdminManagedRecords={
  playlists?:EPlaylist[];collections?:Collection[];reports?:Report[];packages?:Pkg[];banners?:Banner[];
  announcements?:Announcement[];notifications?:Notif[];ads?:AdminAdCampaign[];promos?:Promo[];
  notes?:Array<{id:string;entity:string;by:string;text:string;t:number}>;
};
export async function getAdminManagedRecords(){return request<{records:AdminManagedRecords}>("/admin/managed-records/")}
export async function saveAdminManagedRecord(category:AdminManagedCategory,id:string,data:Record<string,unknown>){
  const token=await csrfToken();
  return request<{record:AdminManagedRecord}>(`/admin/managed-records/${encodeURIComponent(category)}/${encodeURIComponent(id)}/`,{
    method:"PUT",headers:{"X-CSRFToken":token},body:JSON.stringify({data}),
  });
}
export async function deleteAdminManagedRecord(category:AdminManagedCategory,id:string){
  const token=await csrfToken();
  return request<{deleted:boolean}>(`/admin/managed-records/${encodeURIComponent(category)}/${encodeURIComponent(id)}/delete/`,{
    method:"DELETE",headers:{"X-CSRFToken":token},
  });
}
export async function trackPublicBannerEvent(id:string,event:"impression"|"click"){
  return post<{record:AdminManagedRecord}>(`/platform/banners/${encodeURIComponent(id)}/event/`,{event});
}
export async function getPublicPlatformContent(){
  return request<{settings:{maintenance:boolean;maintenanceMsg:string};banners:Banner[];announcements:Announcement[]}>("/platform/content/");
}
export function getAdminIdentityDocumentUrl(creatorId:number){return `${apiBase()}/admin/creators/${creatorId}/identity-document/`}
export async function reviewAdminCreatorIdentity(creatorId:number,status:"approved"|"rejected",note=""){
  return post<{id:number;identityStatus:CreatorIdentityStatus;identityReviewNote:string}>(`/admin/creators/${creatorId}/identity-review/`,{status,note});
}
export async function setAdminCreatorStatus(id:number,status:"active"|"suspended"){
  return post<{id:number;status:"active"|"suspended"}>(`/admin/creators/${id}/status/`,{status});
}
export async function updateAdminCreatorProfile(id:number,profile:Record<string,unknown>){
  return post<{creator:StudioCreator}>(`/admin/creators/${id}/profile/`,profile);
}
export type AdminLyricLine=string|{text?:string;time?:number|null;t?:number|null;start?:number|null};
export type AdminSplitShare={id:string;name:string;email:string;role:string;percentage:number;acceptedAt:string|null;payoutConfigured:boolean;isOwner:boolean};
export type AdminSplitAgreement={version:number;status:string;effectiveFrom:string|null;effectiveUntil:string|null;createdAt:string;percentageTotal:number;allAccepted:boolean;shares:AdminSplitShare[]};
export type AdminStudioSong={
  id:string;title:string;artist:string;creatorId:number;email:string;genre:string;language:string;explicit:boolean;
  visibility:string;requestedVisibility:string;review:string;takedown:boolean;reviewNote:string;mediaType:"audio"|"video"|"audio_video";
  audioId:string|null;videoId:string|null;coverId:string|null;hasVideo:boolean;hasLyrics:boolean;
  audioName:string;videoName:string;duration:number;videoDuration:number;offset:number;aligned:boolean;lyrics:AdminLyricLine[];
  desc:string;background:string;releaseDate:string;publishAt:string;rightsConfirmed:boolean;pline:string;license:string;isrc:string;owner:string;
  credits:Array<{name?:string;role?:string}>;splits:Array<{id?:string;name?:string;role?:string;pct?:number;email?:string;status?:string}>;
  splitAgreementHistory:AdminSplitAgreement[];reviewIssues?:string[];submittedAt:string|null;reviewedAt:string|null;
  album:string;albumId:string|null;tags:string[];radio:boolean;streams:number;likes:number;videoPlays:number;createdAt:string|number;
};
export async function getAdminSongs(){return request<{songs:AdminStudioSong[]}>("/admin/songs/")}
export async function getAdminSong(id:string){return request<{song:AdminStudioSong}>(`/admin/songs/${encodeURIComponent(id)}/`)}
export async function getAdminPlaylists(){return request<{playlists:RemotePlaylist[]}>("/admin/playlists/")}
export type AdminLibraryItem={id:string;kind:string;item:string;creator:string;ownerName:string;ownerEmail:string;createdAt:string};
export type AdminListenerLibrary={counts:{playlists:number;albums:number;artists:number;likedSongs:number;recentPlays:number;recentSearches:number;videoPlays:number};items:AdminLibraryItem[]};
export async function getAdminListenerLibrary(){return request<AdminListenerLibrary>("/admin/listener-library/")}
export type AdminPersonalizedMix={id:string;key:string;name:string;genre:string;description:string;trackCount:number;algorithmVersion:number;generatedAt:string;ownerName:string;ownerEmail:string};
export type AdminMixSignal={listener:string;email:string;song:string;artist:string;plays:number;liked:boolean;lastPlayedAt:string|null};
export async function getAdminPersonalizedMixes(){return request<{mixes:AdminPersonalizedMix[];signals:AdminMixSignal[]}>("/admin/personalized-mixes/")}
export async function reviewAdminPlaylist(id:string,decision:"approve"|"reject",note=""){return post<{playlist:RemotePlaylist}>(`/admin/playlists/${encodeURIComponent(id)}/review/`,{decision,note})}
export async function setAdminPlaylistDeleted(id:string,deleted:boolean){return post<{playlist:RemotePlaylist}>(`/admin/playlists/${encodeURIComponent(id)}/status/`,{deleted})}
export async function reviewAdminSong(id:string,decision:"approve"|"reject",note=""){return post<{song:any}>(`/admin/songs/${id}/review/`,{decision,note})}
export async function getAdminPodcastQueue(){return request<{shows:PodcastShow[];episodes:Array<PodcastEpisode&{showId:string;showTitle:string;artist:string;email:string}>}>("/admin/podcasts/")}
export async function reviewAdminPodcastShow(id:string,decision:"approve"|"reject",note=""){return post<{show:PodcastShow}>(`/admin/podcasts/shows/${encodeURIComponent(id)}/review/`,{decision,note})}
export async function reviewAdminPodcastEpisode(id:string,decision:"approve"|"reject",note=""){return post<{episode:PodcastEpisode}>(`/admin/podcasts/episodes/${encodeURIComponent(id)}/review/`,{decision,note})}
export async function setAdminSongStatus(id:string,status:"takedown"|"restore",note=""){return post<{song:any}>(`/admin/songs/${id}/status/`,{status,note})}
export async function updateAdminPlatformSettings(settings:Record<string,unknown>){return post<{settings:Record<string,unknown>}>("/admin/platform-settings/",settings)}
export async function requestCreatorPayout(amount:number){return post<{payout:{id:string;amount:number;number:string;status:string;created:string};balance:number}>("/studio/payouts/",{amount})}
export async function updateAdminPayout(id:string,status:"approved"|"paid"|"held"|"rejected",note=""){return post<{id:string;status:"approved"|"paid"|"held"|"rejected";note:string}>(`/admin/payouts/${id}/status/`,{status,note})}
