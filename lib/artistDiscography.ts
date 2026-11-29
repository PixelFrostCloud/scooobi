import { Album, Artist, albums, Track, tracks } from "@/lib/data";

export type ArtistRelease = {
  id: string;
  name: string;
  kind: string;
  releaseDate: string;
  color: string;
  image?: string;
  href: string;
  tracks: Track[];
};

export function getArtistTracks(artist: Artist) {
  return tracks.filter(track => artist.creatorId != null
    ? track.artistInfo?.id === artist.creatorId
    : track.id.startsWith("u_") && track.artist === artist.name);
}

export function getArtistReleases(artist: Artist, artistTracks: Track[]): ArtistRelease[] {
  const groupedTrackIds = new Set<string>();
  const albumReleases = albums
    .filter(album => album.artist === artist.name && (album.databaseId || album.id.startsWith("ua-")))
    .flatMap((album: Album) => {
      const releaseTracks = artistTracks.filter(track => album.databaseId
        ? track.albumId === album.databaseId
        : track.album === album.name);
      if (!releaseTracks.length) return [];
      releaseTracks.forEach(track => groupedTrackIds.add(track.id));
      return [{
        id: album.id,
        name: album.name,
        kind: album.kind ?? "Album",
        releaseDate: album.releaseDate ?? "",
        color: album.color,
        image: album.image ?? releaseTracks[0].cover,
        href: `/album/${album.id}`,
        tracks: releaseTracks,
      }];
    });
  const singleReleases = artistTracks
    .filter(track => !groupedTrackIds.has(track.id))
    .map(track => ({
      id: `single-${track.id}`,
      name: track.title,
      kind: "Single",
      releaseDate: track.releaseDate ?? "",
      color: track.color,
      image: track.cover,
      href: `/track/${track.id}`,
      tracks: [track],
    }));

  return [...albumReleases, ...singleReleases].sort((a, b) => {
    const dateDifference = (Date.parse(b.releaseDate) || 0) - (Date.parse(a.releaseDate) || 0);
    return dateDifference || a.name.localeCompare(b.name);
  });
}
