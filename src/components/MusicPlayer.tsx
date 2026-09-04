import { useCallback, useEffect, useRef, useState } from 'react';
import localforage from 'localforage';
import clsx from 'clsx';
import { AnimatePresence, motion } from 'motion/react';
import Button from './Button';
import prev from '/assets/prev.svg';
import next from '/assets/next.svg';
import pause from '/assets/pause.svg';
import play from '/assets/play.svg';
import shuffle from '/assets/shuffle.svg';

import Youtube, { type YouTubeProps } from 'react-youtube';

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

// TODO: maybe move all of this into a reducer?? this logic is getting quite complicated for a component

export default function MusicPlayer({ className }: props) {
  const [playlistVideos, setPlaylistVideos] = useState<PlaylistVideo[]>([]); // holds the list of pertinent information regarding playlist videos
  const [currSongIndex, setCurrSongIndex] = useState(0); // index in the playlistVideos object
  const [currSongDuration, setCurrSongDuration] = useState(0); // expressed in seconds
  const [elapsedTime, setElapsedTime] = useState(0); // seconds since the start of the song, retrieved from player state
  const [playQueue, setPlayQueue] = useState<string[]>([]); // holds videoIds of past songs (not indices as that could change if the playlist refreshes)
  const [shouldScroll, setShouldScroll] = useState(false); // holds whether or not the song title should scroll

  const [loading, setLoading] = useState(true); // is true when the API request is sent but response isn't received
  const [isShuffleOn, setIsShuffleOn] = useState(false);
  const [isPaused, setIsPaused] = useState(true);
  const [isScrolling, setIsScrolling] = useState(false);

  const titleBoxRef = useRef<HTMLDivElement>(null); // this and the ref below are used to determine if the song title should scroll based on width
  const titleTextRef = useRef<HTMLHeadingElement>(null);
  const playerRef = useRef<Youtube>(null);

  const [playerOpts, setPlayerOpts] = useState<YouTubeProps['opts']>({
    playerVars: {
      autoplay: 0,
    },
  });

  function getRandomSongIndex() {
    let result = Math.floor(Math.random() * playlistVideos.length);

    // make sure next song is not within the last 5 songs in the queue cause then it doesn't really feel random
    while (
      playQueue
        .slice(-5)
        .map((vid) => playlistVideos.findIndex((pv) => pv.videoId === vid))
        .includes(result)
    ) {
      result = Math.floor(Math.random() * playlistVideos.length);
    }

    return result;
  }

  function getPrevSongIndex() {
    return currSongIndex <= 0 ? playlistVideos.length - 1 : currSongIndex - 1;
  }

  function getNextSongIndex() {
    return currSongIndex >= playlistVideos.length - 1 ? 0 : currSongIndex + 1;
  }

  const checkElapsedTime = useCallback(() => {
    console.log(isScrolling);
    if (!isScrolling && playerRef && playerRef.current !== null) {
      setElapsedTime(Math.round(playerRef.current.getCurrentTime()));
    }
  }, [isScrolling]);

  // just a bunch of ref handling
  useEffect(() => {
    let durationInterval = 0;

    if (titleBoxRef && titleTextRef && titleBoxRef.current && titleTextRef.current) {
      if (titleTextRef.current.scrollWidth > titleBoxRef.current.scrollWidth) {
        setShouldScroll(true);
      } else {
        setShouldScroll(false);
      }
    }

    durationInterval = setInterval(checkElapsedTime, 100);

    return () => clearInterval(durationInterval);
  }, [currSongIndex, titleTextRef, titleBoxRef, checkElapsedTime]);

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
        let updateQueue = true;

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

          let firstVideoId = '';

          if (new Date().getTime() - lastAPICall.getTime() > 30 * 60 * 1000) {
            console.log('checking api for playlist updates...');
            // refresh playlist only if it's been 30 minutes past the previous API call
            firstVideoId = await updatePlaylistVideos().then((pv) => {
              setPlaylistVideos(pv);
              return pv[0].videoId;
            });
          } else {
            firstVideoId = await localforage.getItem('ccbirthday-videos').then((pv) => {
              console.log('local results found, using those instead');
              if (isPlaylistVideoList(pv)) {
                setPlaylistVideos(pv);
                return pv[0].videoId;
              } else return '';
            });
          }

          // if local storage is not correctly formed, it needs to be overwritten
          if (!firstVideoId) {
            console.log('data from local storage is not correctly formed, using api...');
            firstVideoId = await updatePlaylistVideos().then((pv) => {
              setPlaylistVideos(pv);
              return pv[0].videoId;
            });
          }

          // if the queue is empty (on the first run of this loop), fill it with the first videoId
          if (updateQueue) {
            setPlayQueue([firstVideoId]);
            setPlayerOpts((prev: YouTubeProps['opts']) => {
              return {
                ...prev,
                playerVars: { ...prev.playerVars, autoplay: 1 },
              };
            });
          }

          setLoading(false);
          updateQueue = false;

          await delay(5); // repeat this check every 5 mins
        }
      } catch (e) {
        console.error('unknown error. send me the error over text and i will try to fix T_T', e);
      }
    }

    getPlaylistVideosAndLoop();
  }, []);

  // TODO: pause music on thumbnail click
  // yayy data accumulation works : )

  // TODO: maybe remove shadow when loading, just move thumbnail to the section where it actually has loaded
  const playerStyles = clsx(
    'relative flex shrink-0 items-center justify-center overflow-hidden shadow-lg aspect-square rounded-4xl',
  );

  return (
    <div className={`bubble flex gap-4 justify-stretch p-8 rounded-[3rem] z-10 ${className}`}>
      {loading ? (
        <>
          <div className={playerStyles}>
            <div className="w-full h-full animate-pulse bg-medium/20"></div>
          </div>
          <div className="flex flex-col gap-4 select-none grow animate-pulse">
            <h3 className="w-full text-4xl text-transparent font-clock rounded-xl bg-medium/20">loading...</h3>
            <h4 className="pl-2 text-3xl text-transparent max-w-32 rounded-xl font-pixel bg-medium/20 ">idk...</h4>
          </div>
        </>
      ) : 0 <= currSongIndex && currSongIndex < playlistVideos.length ? (
        <>
          <div className={`${playerStyles} thumbnail`}>
            <img
              src={playlistVideos[currSongIndex].thumbnail.url}
              alt=""
              className="object-cover w-auto h-auto scale-102 min-h-4/3"
            />
          </div>
          <div
            ref={(elem) => {
              if (elem) titleBoxRef.current = elem;
            }}
            className="flex flex-col gap-4 grow text-medium"
          >
            <h3
              ref={(elem) => {
                if (elem) titleTextRef.current = elem;
              }}
              className="relative font-clock text-4xl overflow-x-clip text-nowrap mask-x-from-98% mask-x-to-100% -mb-4"
            >
              {/* hacky fix to have the correct height lol */}
              <span className="text-transparent">h</span>
              <motion.span
                className="absolute w-min"
                key={playlistVideos[currSongIndex].videoId}
                initial={{ left: '0.25rem', right: 'auto' }}
                animate={shouldScroll ? { left: 'auto', right: '0.25rem' } : 'initial'}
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
            <h4 className="pl-2 text-3xl font-pixel">{playlistVideos[currSongIndex].artist.split(' - Topic')[0]}</h4>
            <div className="flex flex-col items-center w-full grow">
              <div className="flex flex-col w-full">
                <input
                  type="range"
                  min={0}
                  max={currSongDuration}
                  value={elapsedTime}
                  onChange={(e) => {
                    setIsScrolling(true);
                    setElapsedTime(Number(e.target.value));
                  }}
                  onMouseUp={() => {
                    setIsScrolling(false);
                    if (playerRef && playerRef.current) playerRef.current.seekTo(elapsedTime);
                  }}
                  onKeyUp={() => {
                    setIsScrolling(false);
                    if (playerRef && playerRef.current) playerRef.current.seekTo(elapsedTime);
                  }}
                  onTouchEnd={() => {
                    setIsScrolling(false);
                    if (playerRef && playerRef.current) playerRef.current.seekTo(elapsedTime);
                  }}
                />
                <div className="flex justify-between">
                  <span>{`${Math.floor(elapsedTime / 60)}:${String(elapsedTime % 60).padStart(2, '0')}`}</span>
                  <span>{`${Math.floor(currSongDuration / 60)}:${String(currSongDuration % 60).padStart(2, '0')}`}</span>
                </div>
              </div>
              <div className="flex flex-row h-16 gap-2">
                <Button
                  onClick={() => {
                    let prevSongIndex;
                    if (playQueue.length <= 1) {
                      prevSongIndex = isShuffleOn ? getRandomSongIndex() : getPrevSongIndex();
                      setPlayQueue([playlistVideos[prevSongIndex].videoId]);
                    } else {
                      const prevVideoId = playQueue[playQueue.length - 2];
                      setPlayQueue((prev) => prev.slice(0, -1));
                      prevSongIndex = playlistVideos.findIndex((pv) => pv.videoId === prevVideoId);
                    }
                    setIsPaused(false);
                    setCurrSongIndex(prevSongIndex);
                  }}
                  className="w-16 h-16"
                >
                  <img src={prev} className="w-3/5" />
                </Button>
                <Button
                  onClick={() => {
                    if (playerRef && playerRef.current) {
                      if (isPaused) playerRef.current.playVideo();
                      else playerRef.current.pauseVideo();
                    }
                    setIsPaused((prev) => !prev);
                  }}
                  className="w-16 h-16"
                >
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={isPaused ? 'play' : 'pause'}
                      src={isPaused ? play : pause}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                      transition={{
                        duration: 0.05,
                      }}
                      className="w-3/5"
                    />
                  </AnimatePresence>
                </Button>
                <Button
                  onClick={() => {
                    const newSongIndex = isShuffleOn ? getRandomSongIndex() : getNextSongIndex();

                    setPlayQueue((prev) => [...prev, playlistVideos[newSongIndex].videoId]);
                    setIsPaused(false);
                    setCurrSongIndex(newSongIndex);
                  }}
                  className="w-16 h-16"
                >
                  <img src={next} className="w-3/5" />
                </Button>
                <Button
                  toggleable
                  onClick={() => {
                    setIsShuffleOn((prev) => !prev);
                  }}
                  className="w-16 h-16 "
                >
                  <img src={shuffle} className="w-3/5" />
                </Button>
              </div>
              {/* volume, do i want this to be vertical to be quirky? alternatively, 
              press button for volume and a separate thing comes out the side. 
              too much work? */}
            </div>
          </div>
          <Youtube
            ref={playerRef}
            onReady={(e) => {
              setCurrSongDuration(e.target.getDuration());
              playerRef.current = e.target;
            }}
            videoId={playlistVideos[currSongIndex].videoId}
            opts={playerOpts}
            className="absolute right-0 -bottom-6/5"
          />
        </>
      ) : (
        <></> // TODO: create failure interface (simple enough, just a big frowny face with a small message)
      )}
    </div>
  );
}
