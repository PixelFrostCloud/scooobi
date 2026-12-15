import { getAdminCreatorData, getAdminManagedRecords, getAdminSongs, getAdminUsers, type AdminStudioSong } from "@/lib/api";
import type { ArtistRec, LyricRec, Payout, SongRec, User, VideoRec } from "./types";
import { useAdmin } from "@/store/admin";
import { useAdminAuth } from "@/store/adminAuth";
import { canRole } from "@/lib/admin/rbac";

const timestamp = (value: string | number | null | undefined) => {
  if (typeof value === "number") return value < 10_000_000_000 ? value * 1000 : value;
  return value ? Date.parse(value) || 0 : 0;
};

const releaseStatus = (song: AdminStudioSong): SongRec["status"] => {
  if (song.takedown) return "takedown";
  if (song.review === "pending") return "pending";
  if (song.review === "rejected") return "rejected";
  return song.review === "approved" && ["public", "scheduled"].includes(song.visibility) ? "live" : "draft";
};

const mapUsers = (accounts: Awaited<ReturnType<typeof getAdminUsers>>["users"]): User[] =>
  accounts.map((user) => ({
    id: String(user.id),
    name: user.display_name,
    email: user.email,
    country: user.country || "Not provided",
    status: user.is_active ? "active" : "suspended",
    plan: "Not available",
    joined: timestamp(user.date_joined),
    lastActive: timestamp(user.last_login),
    role: user.account_type === "creator" ? "artist" : "listener",
    streams: user.streams,
    minutes: 0,
    devices: 0,
    verifiedEmail: false,
    flags: [],
    notes: [],
  }));

const mapArtists = (creators: Awaited<ReturnType<typeof getAdminCreatorData>>["creators"]): ArtistRec[] =>
  creators.map((creator) => ({
    id: String(creator.id),
    name: creator.name,
    userId: String(creator.userId),
    email: creator.email,
    country: creator.country,
    fullName: creator.fullName,
    contactEmail: creator.contactEmail,
    phone: creator.phone,
    address: creator.address,
    city: creator.city,
    postalCode: creator.postalCode,
    taxId: creator.taxId,
    labelName: creator.labelName,
    labelLegalName: creator.labelLegalName,
    labelRegistrationNumber: creator.labelRegistrationNumber,
    labelTaxId: creator.labelTaxId,
    labelCountry: creator.labelCountry,
    labelAddress: creator.labelAddress,
    labelCity: creator.labelCity,
    labelPostalCode: creator.labelPostalCode,
    labelEmail: creator.labelEmail,
    labelPhone: creator.labelPhone,
    labelWebsite: creator.labelWebsite,
    labelDescription: creator.labelDescription,
    labelLogoId: creator.labelLogoId,
    labelActive: creator.labelActive,
    status: creator.status === "review" ? "pending" : creator.status,
    verified: creator.identityStatus === "approved",
    identityStatus: creator.identityStatus,
    identitySubmittedAt: creator.identitySubmittedAt,
    joined: timestamp(creator.created),
    streams: creator.streams,
    feePaid: creator.feePaid,
    payout: creator.payout,
    genre: creator.genre || "Not available",
    followers: creator.followers,
    songs: creator.songs,
    notes: [],
  }));

const mapPayouts = (payouts: Awaited<ReturnType<typeof getAdminCreatorData>>["payouts"]): Payout[] =>
  payouts.map((payout) => ({
    id: payout.id,
    artist: payout.creator,
    amount: payout.amount,
    status: payout.status,
    requested: timestamp(payout.created),
    reviewNote: payout.note,
  }));

const mapSongs = (records: AdminStudioSong[]): SongRec[] =>
  records.filter((song) => song.mediaType !== "video").map((song) => ({
    id: song.id,
    title: song.title,
    artistId: String(song.creatorId),
    artist: song.artist,
    album: song.album || "Single",
    genre: song.genre,
    status: releaseStatus(song),
    explicit: song.explicit,
    streams: song.streams,
    likes: song.likes,
    duration: song.duration,
    submitted: timestamp(song.createdAt),
    hasVideo: song.hasVideo,
    hasLyrics: song.hasLyrics,
    reviewNote: song.reviewNote,
    notes: [],
  }));

const mapVideos = (records: AdminStudioSong[]): VideoRec[] =>
  records.filter((song) => song.hasVideo && song.videoId).map((song) => ({
    id: song.id,
    title: song.title,
    artist: song.artist,
    songId: song.id,
    status: releaseStatus(song),
    duration: song.videoDuration || song.duration,
    synced: song.aligned,
    views: song.videoPlays,
    submitted: timestamp(song.createdAt),
    reviewNote: song.reviewNote,
    audioId: song.audioId,
    videoId: song.videoId,
    coverId: song.coverId,
    offset: song.offset,
    videoDuration: song.videoDuration,
    notes: [],
  }));

const textOf = (line: AdminStudioSong["lyrics"][number]) =>
  typeof line === "string" ? line : line.text || "";

let refreshRequest = 0;

const mapLyrics = (records: AdminStudioSong[]): LyricRec[] =>
  records.filter((song) => song.mediaType !== "video" && song.hasLyrics && song.lyrics.length > 0).map((song) => ({
    id: song.id,
    songTitle: song.title,
    artist: song.artist,
    songId: song.id,
    lines: song.lyrics.length,
    synced: song.lyrics.some((line) => typeof line !== "string" &&
      [line.time, line.t, line.start].some((time) => typeof time === "number")),
    status: releaseStatus(song),
    language: song.language,
    submitted: timestamp(song.createdAt),
    reviewNote: song.reviewNote,
    sample: song.lyrics.slice(0, 3).map(textOf),
    lyrics: song.lyrics.map(textOf),
    notes: [],
  }));

export async function refreshAdminCatalog(options: { silent?: boolean } = {}) {
  const request = ++refreshRequest;
  const store = useAdmin.getState();
  store.set({ ...(options.silent ? {} : { coreLoading: true }), coreError: "" });
  try {
    const role = useAdminAuth.getState().session?.role;
    const [users, creators, songs, managed] = await Promise.all([
      canRole(role, "users.write") ? getAdminUsers() : Promise.resolve(null),
      getAdminCreatorData(),
      canRole(role, "content.write") || canRole(role, "approvals.write") ? getAdminSongs() : Promise.resolve(null),
      getAdminManagedRecords(),
    ]);
    const entityNotes=(managed.records.notes??[]).reduce<Record<string,{id:string;t:number;by:string;text:string}[]>>((result,note)=>{
      result[note.entity]=[...(result[note.entity]??[]),{id:note.id,t:note.t,by:note.by,text:note.text}];
      return result;
    },{});
    if (request !== refreshRequest) return;
    useAdmin.getState().set({
      users: users ? mapUsers(users.users) : [],
      artists: mapArtists(creators.creators),
      payouts: mapPayouts(creators.payouts),
      songs: songs ? mapSongs(songs.songs) : [],
      videos: songs ? mapVideos(songs.songs) : [],
      lyrics: songs ? mapLyrics(songs.songs) : [],
      playlists: managed.records.playlists??[],
      collections: managed.records.collections??[],
      reports: managed.records.reports??[],
      packages: managed.records.packages??[],
      banners: managed.records.banners??[],
      announcements: managed.records.announcements??[],
      notifications: managed.records.notifications??[],
      ads: managed.records.ads??[],
      promos: managed.records.promos??[],
      entityNotes,
      coreLoading: false,
      coreError: "",
    });
  } catch (error) {
    if (request !== refreshRequest) return;
    useAdmin.getState().set({ coreLoading: false, coreError: error instanceof Error ? error.message : "Could not load live admin records." });
    throw error;
  }
}
