import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import localforage from 'localforage';
import clsx from 'clsx';
import { AnimatePresence, motion, type Variants } from 'motion/react';
import Button from './Button';
import prev from '/assets/prev.svg';
import next from '/assets/next.svg';
import pause from '/assets/pause.svg';
import play from '/assets/play.svg';
import shuffle from '/assets/shuffle.svg';
import loop from '/assets/loop.svg';

import Youtube from 'react-youtube';
import { useMusicPlayer } from '../hooks/useMusicPlayer';
import { useClickOutside } from '../hooks/useClickOutside';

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

export default function MusicPlayer({ className }: props) {
  const [shouldScroll, setShouldScroll] = useState(false); // holds whether or not the song title should scroll
  const [thumbnailDirection, setThumbnailDirection] = useState<'left' | 'right'>('right'); // holds which direction the thumbnail should exit to when transitioning songs
  const [randomThumbnails, setRandomThumbnails] = useState<number[]>([]); // random indices for thumbnails for neat effect when hovering over song thumbnail
  const [showPlaylist, setShowPlaylist] = useState(false); // whether to show the playlist modal

  const titleBoxRef = useRef<HTMLDivElement>(null); // this and the ref below are used to determine if the song title should scroll based on width
  const titleTextRef = useRef<HTMLSpanElement>(null);
  const playerRef = useRef<Youtube>(null);
  const playlistRef = useRef<HTMLDivElement>(null);

  useClickOutside(playlistRef, () => setShowPlaylist(false));

  // TODO: easter eggs (one):
  // * egg room ost
  // animations for each song holy moly skull

  const {
    playerState: {
      currSong,
      elapsedTime,
      playlistVideos,
      isLoading,
      isPlaying,
      isScrolling,
      isShuffleOn,
      isLoopOn,
      autoplay,
    },
    checkLoading,
    updatePlaylist,
    togglePause,
    toggleShuffle,
    toggleLoop,
    setLoading,
    scrollTime,
    updateTime,
    seekTime,
    setSong,
    prevSong,
    nextSong,
    setRef,
  } = useMusicPlayer([], playerRef);

  const checkElapsedTime = useCallback(() => {
    if (!isScrolling && playerRef && playerRef.current !== null) {
      updateTime(Math.round(playerRef.current.getCurrentTime()));
    }
  }, [isScrolling, updateTime]);

  // just a bunch of ref handling
  useEffect(() => {
    let durationInterval = 0;
    let checkLoadingInterval = 0;

    // timeout added since titleBoxRef's scrollWidth is not correct immediately on effect run
    setTimeout(() => {
      if (titleBoxRef && titleTextRef && titleBoxRef.current && titleTextRef.current) {
        if (titleTextRef.current.clientWidth > titleBoxRef.current.clientWidth) {
          setShouldScroll(true);
        } else {
          setShouldScroll(false);
        }
      }
    }, 100);

    durationInterval = setInterval(checkElapsedTime, 200);
    checkLoadingInterval = setInterval(() => {
      checkLoading();
    }, 200);

    return () => {
      clearInterval(durationInterval);
      clearInterval(checkLoadingInterval);
    };
  }, [checkElapsedTime, checkLoading, currSong.videoId]);
  // currSong.videoId is added here to refresh the ref width check for each different song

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

          let firstVideoId = '';

          if (new Date().getTime() - lastAPICall.getTime() > 30 * 60 * 1000) {
            console.log('checking api for playlist updates...');
            // refresh playlist only if it's been 30 minutes past the previous API call
            firstVideoId = await updatePlaylistVideos().then((pv) => {
              updatePlaylist(pv);
              return pv[0].videoId;
            });
          } else {
            firstVideoId = await localforage.getItem('ccbirthday-videos').then((pv) => {
              console.log('local results found, using those instead');
              if (isPlaylistVideoList(pv)) {
                updatePlaylist(pv);
                return pv[0].videoId;
              } else return '';
            });
          }

          // if local storage is not correctly formed, it needs to be overwritten
          if (!firstVideoId) {
            console.log('data from local storage is not correctly formed, using api...');
            firstVideoId = await updatePlaylistVideos().then((pv) => {
              updatePlaylist(pv);
              return pv[0].videoId;
            });
          }

          setLoading(false);

          await delay(5); // repeat this check every 5 mins
        }
      } catch (e) {
        console.error('unknown error. send me the error over text and i will try to fix T_T', e);
      }
    }

    getPlaylistVideosAndLoop();
  }, [setLoading, updatePlaylist]);

  const playerStyles = clsx(
    'flex shrink-0 items-center justify-center overflow-hidden shadow-lg aspect-square rounded-4xl',
  );

  const thumbnailVariants: Variants = {
    start: (direction: 'left' | 'right') => ({
      translateX: direction === 'right' ? '2rem' : '-2rem',
      rotate: direction === 'right' ? '6deg' : '-6deg',
      opacity: 0,
    }),
    center: { translateX: 0, rotate: 0, opacity: 1 },
    end: (direction: 'left' | 'right') => ({
      translateX: direction === 'right' ? '-2rem' : '2rem',
      rotate: direction === 'right' ? '-6deg' : '6deg',
      opacity: 0,
    }),
  };

  // TODO: still need to design that input bar thumb lol
  // TODO: playlist search functionality? it's looking like we will have many a song which will be annoying to look through
  // TODO: perhaps remove isLoading from this top ternary conditional and only use it when the iframe is loading?
  // could also then be useful to forbid player operations until the iframe is loaded, since going to the prev/next song
  // then pressing play shortly after can cause some nonsense to happen. actually why does that happen?

  return (
    <div className={`bubble flex gap-4 justify-stretch p-8 rounded-[3rem] z-10 ${className}`}>
      {playlistVideos.length === 0 || currSong.duration < 0 ? (
        <>
          <div className={playerStyles}>
            <div className="w-full h-full animate-pulse bg-medium/20"></div>
          </div>
          <div className="flex flex-col gap-4 select-none grow animate-pulse">
            <h3 className="w-full text-4xl text-transparent font-clock rounded-xl bg-medium/20">loading...</h3>
            <h4 className="pl-2 text-3xl text-transparent max-w-32 rounded-xl font-pixel bg-medium/20 ">idk...</h4>
          </div>
        </>
      ) : currSong ? ( // basic test to see if currSong is loaded properly
        <>
          {/* 
            MARK: thumbnail
          */}
          <AnimatePresence mode="popLayout" custom={thumbnailDirection}>
            {randomThumbnails.length > 0 &&
              randomThumbnails.map((thumbIndex, i) => (
                <motion.div
                  key={`thumbnailHover${thumbIndex}-${i}`}
                  className={`${playerStyles} thumbnail absolute w-52 shadow-none`}
                  initial={{ rotate: 0, translateX: 0, opacity: 1 }}
                  animate={{
                    rotate: `-${6 * (randomThumbnails.length - i)}deg`,
                    translateX: `-${1.5 * (randomThumbnails.length - i)}rem`,
                    opacity: 1,
                  }}
                  exit={{ rotate: 0, translateX: 0, opacity: 0 }}
                >
                  <img
                    src={playlistVideos[thumbIndex].thumbnail.url}
                    className="object-cover w-auto h-auto scale-102 min-h-4/3"
                    alt=""
                  />
                </motion.div>
              ))}
            <motion.div
              custom={thumbnailDirection}
              variants={thumbnailVariants}
              initial="start"
              animate="center"
              exit="end"
              title="click to show playlist!"
              key={currSong.thumbnail.url}
              className={`${playerStyles} relative thumbnail cursor-pointer hover:brightness-110 hover:scale-105 hover:active:scale-95 transition-[scale,brightness]`}
              onMouseDown={(e) => {
                e.stopPropagation();
                setShowPlaylist((prev) => !prev);
                setRandomThumbnails([]);
              }}
              onHoverStart={() =>
                setRandomThumbnails(
                  Array(2)
                    .fill(1) // make array dense
                    .map(() => Math.floor(Math.random() * playlistVideos.length)),
                )
              }
              onHoverEnd={() => setRandomThumbnails([])}
            >
              <img src={currSong.thumbnail.url} alt="" className="object-cover w-auto h-auto scale-102 min-h-4/3" />
            </motion.div>
          </AnimatePresence>
          {/* 
            MARK: playlist
          */}
          <AnimatePresence>
            {showPlaylist && (
              <motion.div
                key="playlist"
                ref={playlistRef}
                initial={{ opacity: 0, translateY: '-4rem' }}
                animate={{ opacity: 1, translateY: 0 }}
                exit={{ opacity: 0, translateY: '-4rem' }}
                className="absolute p-4 bg-teal-100/50 -bottom-7/5 rounded-4xl w-96 h-104 bubble"
              >
                <div className="flex flex-col w-full h-full snap-y *:snap-start overflow-scroll overflow-x-clip scrollbar-thin scrollbar-track-dark/2 scrollbar-thumb-medium/50 rounded-3xl mask-y-from-95% mask-y-to-100%">
                  {playlistVideos.map((pv) => (
                    <button
                      key={`playlist-${pv.videoId}`}
                      onClick={() => {
                        setSong(pv.videoId);
                        setShowPlaylist(false);
                        if (!isPlaying) togglePause();
                      }}
                      className="relative flex flex-row cursor-pointer gap-2 p-2 transition-colors duration-500 h-28 shrink-0 hover:[&>div:first-child]:scale-110 hover:[&>div:first-child]:shadow-md hover:[&>div:first-child]:rotate-6 hover:bg-light/90 hover:inset-shadow-sm hover:inset-shadow-light rounded-3xl overflow-visible"
                    >
                      <div className="flex items-center h-full overflow-hidden transition-transform shadow-medium/50 shrink-0 aspect-square rounded-3xl">
                        <img src={pv.thumbnail.url} className="object-cover w-auto h-auto min-h-4/3 " alt="" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span
                          title={pv.title}
                          className="-mb-1 overflow-hidden text-2xl font-clock text-medium text-nowrap text-ellipsis"
                        >
                          {pv.title}
                        </span>
                        <span className="pl-1 text-xl w-max font-pixel text-medium text-nowrap text-ellipsis">
                          {pv.artist.split(' - Topic')[0]}
                        </span>
                      </div>
                      {currSong.videoId === pv.videoId && (
                        <div className="absolute w-2 h-2 -translate-y-1/2 rounded-full bg-dark top-1/2 right-4 animate-ping" />
                      )}
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          {/* 
            MARK: song info
          */}
          <div ref={titleBoxRef} className="flex flex-col justify-between h-full py-2 grow text-medium">
            <AnimatePresence mode="popLayout">
              <motion.div
                key={currSong.videoId + currSong.title}
                initial={{ translateY: '-2rem', opacity: 0 }}
                animate={{ translateY: 0, opacity: 1 }}
                exit={{ translateY: '2rem', opacity: 0 }}
                className="flex flex-col w-auto min-w-full gap-4"
              >
                <h3
                  title={currSong.title}
                  className="relative font-clock text-4xl overflow-x-clip text-nowrap mask-x-from-98% mask-x-to-100% -mb-4"
                >
                  {/* hacky fix to have the correct height lol */}
                  <span className="text-transparent">h</span>
                  <motion.span
                    className="absolute w-min"
                    ref={(elem) => {
                      if (elem) titleTextRef.current = elem;
                    }}
                    key={currSong.videoId}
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
                    {currSong.title}
                  </motion.span>
                </h3>
                <h4 className="pl-2 text-3xl font-pixel">{currSong.artist.split(' - Topic')[0]}</h4>
              </motion.div>
            </AnimatePresence>
            <div className="flex flex-col items-center w-full gap-3 pl-2">
              <div className="flex flex-col w-full gap-2">
                <input
                  type="range"
                  min={0}
                  max={currSong.duration}
                  value={elapsedTime}
                  className="w-full h-1 rounded-full appearance-none bg-medium/20"
                  style={{
                    backgroundImage: `linear-gradient(to right, var(--medium) ${(elapsedTime / currSong.duration) * 100}%, transparent ${(elapsedTime / currSong.duration) * 100 + 0.1}%)`,
                  }}
                  onChange={(e) => {
                    scrollTime(Number(e.target.value));
                  }}
                  onMouseUp={() => {
                    if (playerRef && playerRef.current) seekTime();
                  }}
                  onKeyUp={() => {
                    if (playerRef && playerRef.current) seekTime();
                  }}
                  onTouchEnd={() => {
                    if (playerRef && playerRef.current) seekTime();
                  }}
                />
                <div className="flex justify-between">
                  <span>{`${Math.floor(elapsedTime / 60)}:${String(elapsedTime % 60).padStart(2, '0')}`}</span>
                  <span>{`${Math.floor(currSong.duration / 60)}:${String(currSong.duration % 60).padStart(2, '0')}`}</span>
                </div>
              </div>
              <div className="flex flex-row gap-1 h-16 *:h-full">
                <Button
                  onClick={() => {
                    setThumbnailDirection('left');
                    prevSong();
                  }}
                  className="rounded-l-3xl"
                >
                  <img src={prev} className="w-3/5" />
                </Button>
                <Button onClick={togglePause}>
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={isPlaying ? 'pause' : 'play'}
                      src={isPlaying ? pause : play}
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
                    setThumbnailDirection('right');
                    nextSong();
                  }}
                >
                  <img src={next} className="w-3/5" />
                </Button>
                <Button toggled={isShuffleOn} onClick={toggleShuffle}>
                  <img src={shuffle} className="w-3/5" />
                </Button>
                <Button toggled={isLoopOn} onClick={toggleLoop} className="rounded-r-3xl">
                  <img src={loop} className="w-3/5" />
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
      <Youtube
        key={currSong.videoId}
        style={{ display: 'none' }}
        onReady={(e) => {
          playerRef.current = e.target;
          setRef(playerRef as RefObject<Youtube>);
        }}
        onEnd={() => {
          updateTime(currSong.duration);
          if (isLoopOn) {
            setTimeout(() => {
              if (playerRef && playerRef.current) {
                playerRef.current.seekTo(0);
                updateTime(0);
              }
            }, 500);
          } else if (isPlaying) nextSong();
        }}
        videoId={currSong.videoId}
        opts={{ playerVars: { autoplay } }} // TODO: need to fix the autoplay
        className="absolute right-0 -bottom-6/5"
      />
    </div>
  );
}
