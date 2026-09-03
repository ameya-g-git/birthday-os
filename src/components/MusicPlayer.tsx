import { useEffect, useState } from 'react';
import localforage from 'localforage';
import clsx from 'clsx';
import { motion } from 'motion/react';
import Button from './Button';
import prev from '/assets/prev.svg';
import next from '/assets/next.svg';
import pause from '/assets/pause.svg';
import play from '/assets/play.svg';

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
  const [currSongIndex, setCurrSongIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [shuffle, setShuffle] = useState(false);
  const [playQueue, setPlayQueue] = useState<string[]>([]); // holds videoIds of past songs

  function getRandomSongIndex() {
    return Math.floor(Math.random() * playlistVideos.length);
  }

  function getPrevSongIndex() {
    return currSongIndex <= 0 ? playlistVideos.length - 1 : currSongIndex - 1;
  }

  function getNextSongIndex() {
    return currSongIndex >= playlistVideos.length - 1 ? 0 : currSongIndex + 1;
  }

  useEffect(() => {
    // * promise-based implementation of setTimeout for use in async functions
    // (so that the function call can occur every `mins` minutes)
    async function delay(mins: number) {
      return new Promise((resolve) => {
        window.setTimeout(() => resolve, mins * 60 * 1000);
      });
    }

    // * type-checking functions to make sure data from localforage is properly formatted
    function isThumbnail(obj: unknown): obj is YTThumbnail {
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

    function isPlaylistVideoList(obj: unknown): obj is PlaylistVideo[] {
      return (
        Array.isArray(obj) &&
        obj.every(
          (val) =>
            typeof val.title == 'string' &&
            typeof val.artist == 'string' &&
            isThumbnail(val.thumbnail) &&
            typeof val.videoId == 'string',
        )
      );
    }

    // * hit the youtube API and get the playlist video information Woaw
    async function updatePlaylistVideos() {
      // da playlist : ) -> https://music.youtube.com/playlist?list=PLEYkUf4cDkyQ
      const playlistInfo = await fetch(
        `/playlist?part=contentDetails%2Csnippet&playlistId=PLEYkUf4cDkyQ&maxResults=50&key=${import.meta.env.VITE_YT_API}`,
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

    // * main effect body, checks API for playlist updates every 30 mins,
    // stores results in localforage to minimize API calls
    async function getPlaylistVideosAndLoop() {
      try {
        while (true) {
          // if property does not exist, make the date real old to trigger API
          const lastAPICall = await localforage
            .getItem<Date>('ccbirthday-lastAPICall')
            .then((value) => {
              if (value == null) return new Date(0);
              return value;
            })
            .catch(() => new Date(0));

          setLoading(true);

          if (new Date().getTime() - lastAPICall.getTime() > 30 * 60 * 1000) {
            console.log('checking api for playlist updates...');
            // refresh playlist only if it's been 30 minutes past the previous API call
            await updatePlaylistVideos().then((pv) => setPlaylistVideos(pv));
          } else {
            await localforage
              .getItem('ccbirthday-videos')
              .then((pv) => {
                console.log('local results found, using those instead');
                if (isPlaylistVideoList(pv)) {
                  setPlaylistVideos(pv);
                } else {
                  throw new TypeError(
                    'data from local storage is not correctly formed, overwriting it...',
                  );
                }
              })
              .catch((e) => {
                console.log(e);
                updatePlaylistVideos().then((pv) => setPlaylistVideos(pv));
              });
          }

          setLoading(false);

          await delay(5); // repeat this check every 5 mins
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

  // TODO: maybe remove shadow when loading, just move thumbnail to the section where it actually has loaded
  const playerStyles = clsx(
    'relative flex shrink-0 items-center justify-center overflow-hidden shadow-lg aspect-square rounded-4xl thumbnail',
  );

  return (
    <div
      className={`bubble flex gap-4 justify-stretch p-8 rounded-[3rem] z-10 ${className}`}
    >
      {false ? (
        <>
          <div className={playerStyles}>
            <div className='w-full h-full animate-pulse bg-medium/20'></div>
          </div>
          <div className='flex flex-col min-w-0'></div>
        </>
      ) : 0 <= currSongIndex && currSongIndex < playlistVideos.length ? (
        <>
          <div className={playerStyles}>
            <img
              src={playlistVideos[currSongIndex].thumbnail.url}
              alt=''
              className='object-cover w-auto h-auto scale-105 min-h-4/3'
            />
          </div>
          <div className='flex flex-col gap-2 grow text-medium'>
            <h3 className='relative font-clock text-4xl overflow-x-clip text-nowrap mask-x-from-98% mask-x-to-100% -mb-4'>
              {/* hacky fix to have the correct height lol */}
              <span className='text-transparent'>h</span>
              <motion.span
                className='absolute w-min'
                key={playlistVideos[currSongIndex].videoId}
                initial={{ left: '0.25rem', right: 'auto' }}
                animate={{ left: 'auto', right: '0.25rem' }}
                transition={{
                  repeat: Infinity,
                  repeatType: 'reverse',
                  delay: 3,
                  repeatDelay: 5,
                  duration: 7,
                  ease: 'linear',
                }}
              >
                {playlistVideos[currSongIndex].title}
              </motion.span>
            </h3>
            <div></div>
            <h4 className='pl-2 text-3xl font-pixel'>
              {playlistVideos[currSongIndex].artist.split(' - Topic')[0]}
            </h4>
            <div className='flex flex-col items-center w-full grow'>
              {/* TODO: music progress bar */}
              <div className='flex flex-row h-16 gap-2'>
                {/* prev, pause, next, shuffle toggle */}
                <Button
                  onClick={() => {
                    let prevSongIndex;
                    if (playQueue.length <= 1) {
                      prevSongIndex = shuffle
                        ? getRandomSongIndex()
                        : getPrevSongIndex();
                      setPlayQueue([playlistVideos[prevSongIndex].videoId]);
                    } else {
                      const prevVideoId = playQueue[playQueue.length - 1];
                      setPlayQueue((prev) => prev.slice(0, -1));
                      prevSongIndex = playlistVideos.findIndex(
                        (pv) => pv.videoId === prevVideoId,
                      );
                    }
                    setCurrSongIndex(prevSongIndex);
                  }}
                  className='w-16 h-16'
                >
                  <img src={prev} className='w-3/5' />
                </Button>
                <Button onClick={() => {}} className='w-16 h-16'>
                  <img src={pause} className='w-3/5' />
                  {/* TODO: need to add functionality for pause button based on (i assume) iframe properties */}
                </Button>

                <Button
                  onClick={() => {
                    const newSongIndex = shuffle
                      ? getRandomSongIndex()
                      : getNextSongIndex();

                    setPlayQueue((prev) => [
                      ...prev,
                      playlistVideos[newSongIndex].videoId,
                    ]);
                    setCurrSongIndex(newSongIndex);
                  }}
                  className='w-16 h-16'
                >
                  <img src={next} className='w-3/5' />
                  {/* TODO: need to add functionality for pause button based on (i assume) iframe properties */}
                </Button>
              </div>
              {/* volume, do i want this to be vertical to be quirky? alternatively, 
              press button for volume and a separate thing comes out the side. 
              too much work? */}
            </div>
          </div>
        </>
      ) : (
        <></> // TODO: create failure interface (simple enough, just a big frowny face with a small message)
      )}
    </div>
  );
}
