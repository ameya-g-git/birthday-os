import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import localforage from 'localforage';
import clsx from 'clsx';
import { AnimatePresence, motion, stagger, type Variants } from 'motion/react';
import Button from './Button';
import prev from '/assets/prev.svg';
import next from '/assets/next.svg';
import pause from '/assets/pause.svg';
import play from '/assets/play.svg';
import shuffle from '/assets/shuffle.svg';
import loop from '/assets/loop.svg';
import loading from '/assets/loading.svg';
import search from '/assets/search.svg';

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
  const [songDirQueue, setSongDirQueue] = useState<('<' | '>')[]>([]); // next song is true, prev song is false. tracks those inputs for the forgotten man easter egg
  const [eggObtained, setEggObtained] = useState(false);

  const [searchQuery, setSearchQuery] = useState(''); // the query to search by
  const [showSearchbar, setShowSearchbar] = useState(false);

  const titleBoxRef = useRef<HTMLDivElement>(null); // this and the ref below are used to determine if the song title should scroll based on width
  const titleTextRef = useRef<HTMLSpanElement>(null);
  const playerRef = useRef<Youtube>(null);
  const playlistRef = useRef<HTMLDivElement>(null);

  useClickOutside(playlistRef, () => {
    setShowPlaylist(false);
    setShowSearchbar(false);
    setSearchQuery('');
  });

  function enqueueSongDir(dir: '<' | '>') {
    if (songDirQueue.length === 5) {
      setSongDirQueue((prev) => [...prev.slice(1), dir]);
    } else setSongDirQueue((prev) => [...prev, dir]);
  }

  // TODO: easter eggs (one):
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
    addEgg,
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

  useEffect(() => {
    // localforage.removeItem('ccbirthday-eggindex');
    async function checkForEgg() {
      await localforage.getItem('ccbirthday-eggindex').then((val) => {
        let localEggObtained = false; // used as a synchronous version of eggObtained in case state doesn't change in time

        if (typeof val === 'number' && playlistVideos.length > 0) {
          if (!eggObtained) {
            addEgg(val);
            setTimeout(() => {
              localforage.setItem('ccbirthday-videos', playlistVideos);
            }, 100); // small timeout to ensure state updates
            setEggObtained(true);
            localEggObtained = true; // in case state does not update in time
          }
        }

        if (!eggObtained && !localEggObtained && songDirQueue.join('') === '><><>') {
          const currInd = playlistVideos.findIndex((pv) => pv.videoId === currSong.videoId);
          addEgg(currInd);
          localforage.setItem('ccbirthday-eggindex', currInd);
          localforage.setItem('ccbirthday-videos', playlistVideos);
          setEggObtained(true);
          // TODO: add little glowy "NEW" markers on the songs in the playlist
        }
      });
    }

    checkForEgg();
  }, [addEgg, currSong.videoId, eggObtained, playlistVideos, songDirQueue]);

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
        });

      console.log(playlistInfo);

      let playlistVideos: PlaylistVideo[];

      if (playlistInfo) {
        playlistVideos = playlistInfo.items.map((item) => {
          return {
            title: item.snippet.title,
            artist: item.snippet.videoOwnerChannelTitle,
            thumbnail: item.snippet.thumbnails.standard,
            videoId: item.contentDetails.videoId,
          };
        });
      } else {
        playlistVideos = [
          {
            title: '',
            artist: '',
            thumbnail: {
              url: '',
              width: 0,
              height: 0,
            },
            videoId: '',
          },
        ];
      }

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
              // return new Date(0);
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
              console.log(pv);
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

  const playlistContainerVariants: Variants = {
    initial: { opacity: 0, translateY: '-2rem' },
    animate: { opacity: 1, translateY: 0, transition: { delayChildren: stagger(0.1) } },
    exit: { opacity: 0, translateY: '-4rem' },
  };

  const playlistElemVariants: Variants = {
    initial: { opacity: 0, translateY: '-2rem' },
    animate: { opacity: 1, translateY: 0 },
  };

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
      ) : currSong.videoId.length > 0 ? ( // if this is false, something went wrong with loading the songs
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
                variants={playlistContainerVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                className="absolute p-4 bg-teal-100/50 -bottom-7/5 rounded-4xl w-96 h-104 bubble"
              >
                <motion.div
                  variants={playlistElemVariants}
                  className="flex flex-col w-full h-full snap-y *:snap-start overflow-scroll overflow-x-clip scrollbar-thin scrollbar-track-dark/2 scrollbar-thumb-medium/50 rounded-3xl mask-y-from-95% mask-y-to-100%"
                >
                  {playlistVideos
                    .filter((pv) =>
                      searchQuery
                        .split(' ')
                        .every((sq) => pv.title.toLowerCase().includes(sq) || pv.artist.toLowerCase().includes(sq)),
                    )
                    .map((pv) => (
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
                          <div className="absolute w-2 h-2 rounded-full bg-dark bottom-4 right-4 animate-ping" />
                        )}
                      </button>
                    ))}
                </motion.div>
                <motion.div
                  layout
                  variants={playlistElemVariants}
                  style={{ borderRadius: '999px' }}
                  className="absolute flex flex-row h-12 p-2.5 text-2xl text-dark font-pixel bubble bg-cyan-100/20 -bottom-16 left-0"
                >
                  <button
                    className="transition-transform cursor-pointer hover:scale-125"
                    onClick={() => setShowSearchbar(true)}
                  >
                    <motion.img layout="position" src={search} className="object-fill h-full aspect-square" alt="" />
                  </button>
                  {showSearchbar && (
                    <motion.input
                      layout
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      type="text"
                      onChange={(e) => setSearchQuery(e.target.value)}
                      value={searchQuery}
                      className="w-72 ml-2 h-full pl-2 pt-0.5 rounded-full overflow-hidden"
                      placeholder="search for a song/artist!"
                    />
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
          {/* 
            MARK: song info
          */}
          <div ref={titleBoxRef} className="flex flex-col justify-between h-full py-2 grow text-medium">
            <AnimatePresence mode="popLayout">
              {isLoading && (
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  className="absolute flex items-center justify-center w-10 h-10 p-2 rounded-full bubble left-11 top-11"
                >
                  <img src={loading} className="opacity-50 animate-spin" alt="" />
                </motion.div>
              )}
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
                  id="player-time"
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
              {/* 
                MARK: buttons
              */}
              <div
                // initial={{ scale: 1 }}
                // animate={isLoading ? { scale: 0.9 } : 'initial'}
                className={`flex flex-row gap-1 h-16 *:h-full`}
              >
                <Button
                  disabled={isLoading}
                  onClick={() => {
                    setThumbnailDirection('left');
                    enqueueSongDir('<');
                    prevSong();
                  }}
                  className="rounded-l-3xl"
                >
                  <img src={prev} className="w-3/5" />
                </Button>
                <Button disabled={isLoading} onClick={togglePause}>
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
                  disabled={isLoading}
                  onClick={() => {
                    setThumbnailDirection('right');
                    enqueueSongDir('>');
                    nextSong();
                  }}
                >
                  <img src={next} className="w-3/5" />
                </Button>
                <Button disabled={isLoading} toggled={isShuffleOn} onClick={toggleShuffle}>
                  <img src={shuffle} className="w-3/5" />
                </Button>
                <Button disabled={isLoading} toggled={isLoopOn} onClick={toggleLoop} className="rounded-r-3xl">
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
