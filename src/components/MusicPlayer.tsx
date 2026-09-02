import { useEffect, useState } from 'react';
import localforage from 'localforage';

interface props {
  className: string;
}

interface YTItem {
  kind: string;
  etag: string;
}

interface YTThumbnail {
  [key: string]: {
    url: string;
    width: number;
    height: number;
  };
}

interface PlaylistItem extends YTItem {
  kind: 'youtube#playlistItem';
  id: string;
  snippet: {
    publishedAt: string;
    channelId: string;
    title: string;
    description: string;
    thumbnails: {
      [P in
        | 'default'
        | 'medium'
        | 'high'
        | 'standard'
        | 'maxres']: YTThumbnail[P];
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

interface YTPlaylist extends YTItem {
  kind: 'youtube#playlistItemListResponse';
  items: PlaylistItem[];
}

interface PlaylistVideo {
  title: string;
  artist: string;
  thumbnail: {
    url: string;
    width: number;
    height: number;
  };
  videoId: string;
}

export default function MusicPlayer({ className }: props) {
  const [playlistVideos, setPlaylistVideos] = useState<PlaylistVideo[]>([]);
  const [currSongIndex, setCurrSongIndex] = useState(2);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // hit the youtube API and get the playlist video information Woaw
    async function updatePlaylistVideos() {
      // da playlist : ) -> https://music.youtube.com/playlist?list=PLEYkUf4cDkyQ
      const playlistInfo = await fetch(
        `/playlist?part=contentDetails%2Csnippet&playlistId=PLEYkUf4cDkyQ&key=${import.meta.env.VITE_YT_API}`,
      )
        .then((resp) => resp.json() as Promise<YTPlaylist>)
        .catch((err) => {
          console.error(
            "error: youtube api didn't work. probably hit quota or something. sighhhhh try refreshing and if that doesn't work, it should be good by tomorrow",
            err,
          );
          return {
            kind: 'youtube#playlistItemListResponse',
            items: [] as PlaylistItem[],
          } as YTPlaylist;
        });

      setLoading(false);

      console.log(playlistInfo);

      const playlistVideos: PlaylistVideo[] = playlistInfo.items.map((item) => {
        return {
          title: item.snippet.title,
          artist: item.snippet.videoOwnerChannelTitle,
          thumbnail: item.snippet.thumbnails.standard,
          videoId: item.contentDetails.videoId,
        };
      });

      localforage.setItem('ccbirthday-lastAPICall', new Date());
      localforage.setItem('ccbirthday-videos', playlistVideos);

      return playlistVideos;
    }

    // promise-based implementation of setTimeout for use in async functions
    // (so that the function call can occur every `mins` minutes)
    async function delay(mins: number) {
      return new Promise((resolve) => {
        window.setTimeout(() => resolve, mins * 60 * 1000);
      });
    }

    function isPlaylistVideoList(obj: unknown): obj is PlaylistVideo[] {
      function isThumbnail(obj2: object) {
        return (
          'url' in obj2 &&
          'width' in obj2 &&
          'height' in obj2 &&
          typeof obj2.url == 'string' &&
          typeof obj2.width == 'number' &&
          typeof obj2.height == 'number'
        );
      }

      return (
        Array.isArray(obj) &&
        obj.every(
          (val) =>
            typeof val.title == 'string' &&
            typeof val.artist == 'string' &&
            typeof val.thumbnail == 'object' &&
            isThumbnail(val.thumbnail) &&
            typeof val.videoId == 'string',
        )
      );
    }

    interface PlaylistVideo {
      title: string;
      artist: string;
      thumbnail: {
        url: string;
        width: number;
        height: number;
      };
      videoId: string;
    }

    async function getPlaylistVideosAndLoop() {
      try {
        while (true) {
          // if property does not exist, make the date real old
          const lastAPICall = await localforage
            .getItem<Date>('ccbirthday-lastAPICall')
            .then((value) => {
              if (value == null) return new Date(0);
              return value;
            })
            .catch(() => new Date(0));

          console.log(lastAPICall);

          if (new Date().getTime() - lastAPICall.getTime() > 30 * 60 * 1000) {
            // refresh playlist only if it's been 30 minutes past the previous API call
            await updatePlaylistVideos().then((pv) => setPlaylistVideos(pv));
          } else {
            await localforage.getItem('ccbirthday-videos').then((pv) => {
              if (isPlaylistVideoList(pv)) setPlaylistVideos(pv);
            });
          }

          await delay(5);
        }
      } catch (e) {
        console.error(
          'unknown error. send me the error over text and i will try to fix T_T',
          e,
        );
      }
    }

    getPlaylistVideosAndLoop();
  }, []);

  // TODO: add skeleton loading effect
  // TODO: add funky buttons
  // TODO: pause music on thumbnail click
  // TODO: move buttons on this around just like they do on the CSS website, can steal code from there
  // TODO: add youtube iframe to play audio
  // yayy data accumulation works : )

  return (
    <div className={`bubble flex gap-8 p-8 rounded-[3rem] ${className}`}>
      <div className='flex items-center justify-center h-full overflow-hidden aspect-square rounded-4xl'>
        <img
          src={
            currSongIndex < playlistVideos.length
              ? playlistVideos[currSongIndex].thumbnail.url
              : ''
          }
          alt=''
          className='object-cover w-auto h-auto min-h-4/3'
        />
      </div>
      {/* maybe need to change image sizing */}
      <div className='flex flex-col grow'>
        <h3>song title</h3>
        <h4>artist</h4>
      </div>
    </div>
  );
}
