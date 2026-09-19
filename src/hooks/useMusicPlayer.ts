import { useCallback, useReducer, type RefObject } from 'react';
import type YouTube from 'react-youtube';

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

interface MusicPlayerState {
  playerState: {
    isShuffleOn: boolean;
    isLoopOn: boolean;
    isPlaying: boolean;
    isScrolling: boolean;
    isLoading: boolean;
  };
  currSong: {
    index: number;
    duration: number;
    elapsedTime: number;
  };
  playerRef: RefObject<YouTube | null>;
  playlistVideos: PlaylistVideo[];
  playQueue: string[];
}

interface Action {
  type:
    | 'CHECK_LOADING'
    | 'UPDATE_PLAYLIST'
    | 'TOGGLE_PAUSE'
    | 'TOGGLE_SHUFFLE'
    | 'TOGGLE_LOOP'
    | 'SET_LOADING'
    | 'SCROLL_TIME'
    | 'UPDATE_TIME'
    | 'SEEK_TIME'
    | 'SET_SONG'
    | 'PREV_SONG'
    | 'NEXT_SONG'
    | 'SET_REF';
}

interface UpdatePlaylistAction extends Action {
  type: 'UPDATE_PLAYLIST';
  playlistVideos: PlaylistVideo[];
}

interface UpdateTimeAction extends Action {
  type: 'UPDATE_TIME' | 'SCROLL_TIME' | 'SET_LOADING';
  value: number;
}

interface SetRefAction extends Action {
  type: 'SET_REF';
  playerRef: RefObject<YouTube>;
}

interface SetLoadingAction extends Action {
  type: 'SET_LOADING';
  isLoading: boolean;
}

interface SetSongAction extends Action {
  type: 'SET_SONG';
  videoId: string;
}

function playlistVideoReducer(state: MusicPlayerState, action: Action) {
  // update playlist
  // pause / play music
  // shuffle
  // next song (accounting for shuffle and no shuffle)
  // prev song (ditto)

  const { playlistVideos, playQueue } = state;
  const { index } = state.currSong;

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
    return index <= 0 ? playlistVideos.length - 1 : index - 1;
  }

  function getNextSongIndex() {
    return index >= playlistVideos.length - 1 ? 0 : index + 1;
  }

  switch (action.type) {
    case 'CHECK_LOADING': {
      const { playerRef } = state;

      const newState = { ...state };

      if (playerRef && playerRef.current) {
        newState.playerState.isLoading = playerRef.current.getPlayerState() === 3;
      }

      return state;
    }
    case 'UPDATE_PLAYLIST': {
      const { playlistVideos } = action as UpdatePlaylistAction;

      const newState: MusicPlayerState = {
        ...state,
        playerState: {
          ...state.playerState,
          isLoading: false,
        },
        playlistVideos,
        playQueue: state.playQueue.length === 0 ? [playlistVideos[0].videoId] : state.playQueue,
      };

      return newState;
    }
    case 'TOGGLE_PAUSE': {
      const { playerRef } = state;
      const { isPlaying } = state.playerState;

      if (playerRef && playerRef.current) {
        if (isPlaying) playerRef.current.pauseVideo();
        else playerRef.current.playVideo();
      }

      const newState: MusicPlayerState = {
        ...state,
        playerState: {
          ...state.playerState,
          isPlaying: !state.playerState.isPlaying,
        },
      };

      return newState;
    }
    case 'TOGGLE_SHUFFLE': {
      const newState: MusicPlayerState = {
        ...state,
        playerState: {
          ...state.playerState,
          isShuffleOn: !state.playerState.isShuffleOn,
        },
      };

      return newState;
    }
    case 'TOGGLE_LOOP': {
      const newState: MusicPlayerState = {
        ...state,
        playerState: {
          ...state.playerState,
          isLoopOn: !state.playerState.isLoopOn,
        },
      };

      return newState;
    }
    case 'SET_LOADING': {
      const { isLoading } = action as SetLoadingAction;

      const newState: MusicPlayerState = {
        ...state,
        playerState: {
          ...state.playerState,
          isLoading,
        },
      };

      return newState;
    }
    case 'UPDATE_TIME': {
      const { value } = action as UpdateTimeAction;

      const newState: MusicPlayerState = {
        ...state,
        currSong: {
          ...state.currSong,
          elapsedTime: value,
        },
      };

      return newState;
    }
    case 'SCROLL_TIME': {
      const { value } = action as UpdateTimeAction;

      const newState: MusicPlayerState = {
        ...state,
        playerState: {
          ...state.playerState,
          isScrolling: true,
        },
        currSong: {
          ...state.currSong,
          elapsedTime: value,
        },
      };

      return newState;
    }
    case 'SEEK_TIME': {
      const { playerRef } = state;
      const { elapsedTime } = state.currSong;

      if (playerRef && playerRef.current) playerRef.current.seekTo(elapsedTime);

      const newState: MusicPlayerState = {
        ...state,
        playerState: {
          ...state.playerState,
          isScrolling: false,
        },
      };

      return newState;
    }
    case 'SET_SONG': {
      const { videoId } = action as SetSongAction;
      const newState: MusicPlayerState = {
        ...state,
        currSong: {
          ...state.currSong,
          index: state.playlistVideos.findIndex((pv) => pv.videoId === videoId),
        },
      };

      return newState;
    }
    case 'NEXT_SONG': {
      const { isShuffleOn } = state.playerState;
      let newSongIndex;

      if (isShuffleOn) newSongIndex = getRandomSongIndex();
      else newSongIndex = getNextSongIndex();

      const newQueue = [...state.playQueue, state.playlistVideos[newSongIndex].videoId];

      const newState: MusicPlayerState = {
        ...state,
        playerState: {
          ...state.playerState,
          isPlaying: true,
        },
        currSong: {
          ...state.currSong,
          index: newSongIndex,
          elapsedTime: 0,
        },
        playQueue: newQueue,
      };

      return newState;
    }
    case 'PREV_SONG': {
      const { isShuffleOn } = state.playerState;
      const { playQueue, playlistVideos } = state;
      const newQueue = [...playQueue];

      let newSongIndex;

      if (playQueue.length <= 1) {
        newSongIndex = isShuffleOn ? getRandomSongIndex() : getPrevSongIndex();
      } else {
        newQueue.pop(); // remove the current song from the queue
        const prevSongId = newQueue.pop();
        newSongIndex = playlistVideos.findIndex((pv) => pv.videoId === prevSongId);
      }

      newQueue.push(playlistVideos[newSongIndex].videoId);

      const newState: MusicPlayerState = {
        ...state,
        playerState: {
          ...state.playerState,
          isPlaying: true,
        },
        currSong: {
          ...state.currSong,
          index: newSongIndex,
          elapsedTime: 0,
        },
        playQueue: newQueue,
      };

      return newState;
    }
    case 'SET_REF': {
      const { playerRef } = action as SetRefAction;

      const newState: MusicPlayerState = {
        ...state,
        currSong: {
          ...state.currSong,
          duration: playerRef && playerRef.current ? playerRef.current.getDuration() : 1,
        },
        playerRef,
      };

      return newState;
    }
  }
}

export function useMusicPlayer(initialVideos: PlaylistVideo[], playerRef: RefObject<YouTube | null>) {
  const [musicPlayerState, dispatch] = useReducer(playlistVideoReducer, {
    playerState: {
      isShuffleOn: false,
      isLoopOn: false,
      isPlaying: false,
      isScrolling: false,
      isLoading: true,
    },
    currSong: {
      index: 0,
      duration: -1,
      elapsedTime: 0,
    },
    playerRef,
    playlistVideos: [...initialVideos],
    playQueue: [],
  });

  const checkLoading = useCallback(() => {
    dispatch({
      type: 'CHECK_LOADING',
    });
  }, []);

  const updatePlaylist = useCallback((playlistVideos: PlaylistVideo[]) => {
    dispatch({ type: 'UPDATE_PLAYLIST', playlistVideos } as UpdatePlaylistAction);
  }, []);

  const togglePause = useCallback(() => {
    dispatch({ type: 'TOGGLE_PAUSE' });
  }, []);

  const toggleShuffle = useCallback(() => {
    dispatch({ type: 'TOGGLE_SHUFFLE' });
  }, []);

  const toggleLoop = useCallback(() => {
    dispatch({ type: 'TOGGLE_LOOP' });
  }, []);

  const setLoading = useCallback((isLoading: boolean) => {
    dispatch({ type: 'SET_LOADING', isLoading } as SetLoadingAction);
  }, []);

  const scrollTime = useCallback((value: number) => {
    dispatch({ type: 'SCROLL_TIME', value } as UpdateTimeAction);
  }, []);

  const updateTime = useCallback((value: number) => {
    dispatch({ type: 'UPDATE_TIME', value } as UpdateTimeAction);
  }, []);

  const seekTime = useCallback(() => {
    dispatch({ type: 'SEEK_TIME' });
  }, []);

  const setSong = useCallback((videoId: string) => {
    dispatch({ type: 'SET_SONG', videoId } as SetSongAction);
  }, []);

  const prevSong = useCallback(() => {
    dispatch({ type: 'PREV_SONG' });
  }, []);

  const nextSong = useCallback(() => {
    dispatch({ type: 'NEXT_SONG' });
  }, []);

  const setRef = useCallback((playerRef: RefObject<YouTube>) => {
    dispatch({ type: 'SET_REF', playerRef } as SetRefAction);
  }, []);

  return {
    playerState: {
      ...musicPlayerState.playerState,
      elapsedTime: musicPlayerState.currSong.elapsedTime,
      currSong: {
        ...musicPlayerState.playlistVideos[musicPlayerState.currSong.index],
        duration: musicPlayerState.currSong.duration,
      },
      playlistVideos: musicPlayerState.playlistVideos,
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
  };
}
