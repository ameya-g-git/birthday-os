import type YouTube from 'react-youtube';

export interface YTItem {
  kind: string;
  etag: string;
}

export interface YTThumbnail {
  [key: string]: {
    url: string;
    width: number;
    height: number;
  };
}

export interface YTRef extends YouTube {
  getCurrentTime: () => number;
  getDuration: () => number;
  getPlayerState: () => -1 | 0 | 1 | 2 | 3 | 5;
  seekTo: (time: number) => void;
  pauseVideo: () => void;
  playVideo: () => void;
}

export interface PlaylistItem extends YTItem {
  kind: 'youtube#playlistItem';
  id: string;
  snippet: {
    publishedAt: string;
    channelId: string;
    title: string;
    description: string;
    thumbnails: {
      [P in 'default' | 'medium' | 'high' | 'standard' | 'maxres']: YTThumbnail[P];
    };
    channelTitle: string;
    playlistId: string;
    position: number;
    resourceId: {
      kind: string;
      videoId: string;
    };
    videoOwnerChannelTitle: string;
    videoOwnerChannelId: string;
  };
  contentDetails: {
    videoId: string;
    videoPublishedAt: string;
  };
}

export interface YTPlaylist extends YTItem {
  kind: 'youtube#playlistItemListResponse';
  items: PlaylistItem[];
}

export interface PlaylistVideo {
  title: string;
  artist: string;
  thumbnail: {
    url: string;
    width: number;
    height: number;
  };
  videoId: string;
}

// * type-checking functions to make sure data from localforage is properly formatted
export function isThumbnail(obj: unknown): obj is YTThumbnail {
  return (
    obj != null &&
    typeof obj == 'object' &&
    'url' in obj &&
    'width' in obj &&
    'height' in obj &&
    typeof obj.url == 'string' &&
    typeof obj.width == 'number' &&
    typeof obj.height == 'number'
  );
}

export function isPlaylistVideoList(obj: unknown): obj is PlaylistVideo[] {
  return (
    Array.isArray(obj) &&
    obj.length > 0 &&
    obj.every(
      (val) =>
        typeof val.title == 'string' &&
        typeof val.artist == 'string' &&
        isThumbnail(val.thumbnail) &&
        typeof val.videoId == 'string',
    )
  );
}
