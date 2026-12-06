import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react';
import localforage from 'localforage';

import logoBubble from '/assets/img/bg/bubble_logo.svg';
import starCurve from '/assets/img/bg/star_curve.svg';
import star from '/assets/img/bg/star.svg';
import bigStar from '/assets/img/bg/big_star.png';
import halftone from '/assets/img/bg/halftone.png';
import sun from '/assets/img/bg/sun.png';
import wave from '/assets/img/bg/radial_wave.png';
import rays from '/assets/img/bg/radial_ray.png';
import jerry from '/assets/img/chatbot/jerry.png';
import cake from '/assets/img/bg/bdaycake.svg';

import {
  isStickerImageRect,
  type AllPos,
  type Rect,
  type SnapPosition,
  type StickerImageRect,
} from './types/StickerImageRect';
import useMousePosition from './hooks/useMousePosition';
import { MousePosition } from './context/MousePosition';
import Bubble from './components/Bubble';
import Countdown from './components/Countdown';
import MusicPlayer from './components/MusicPlayer';
import BirthdAI from './components/BirthdAI';
import OSMenu from './components/OSMenu';
import Gallery from './components/Gallery';
import LoginScreen from './components/LoginScreen';
import DesktopSticker from './components/DesktopSticker';
import DeleteCursor from './components/DeleteCursor';
import { AnimatePresence, motion } from 'motion/react';

export default function App() {
  const FOOTER_HEIGHT = 80; // footer is 80px tall
  const SNAP_INSET = 20; // the inset of the snappable area around the screen
  const BDAY_DATE = new Date(2026, 10, 16, 0, 0, 0);
  const WAVENUMBER = 20; // heh

  const position = useMousePosition();

  const [topWindowId, setTopWindowId] = useState<'bday' | 'photo'>('bday');
  const [currUser, setCurrUser] = useState<'cc' | 'jerry'>('cc');
  const [showSignIn, setShowSignIn] = useState(false);
  const [isVFXSimple, setIsVFXSimple] = useState(true);
  const [deleteImages, setDeleteImages] = useState(false);
  const [stickerHoverId, setStickerHoverId] = useState<number>(-1);
  const [currTime, setCurrTime] = useState<Date>(new Date());

  const stickerContRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const interval = setInterval(() => setCurrTime(new Date()), 250);

    return () => clearInterval(interval);
  }, []);

  // this is just an inset rectangle around the screen area
  const [imgStickers, setImgStickers] = useState<StickerImageRect[]>([
    {
      src: '',
      rect: {
        width: window.innerWidth - 2 * SNAP_INSET,
        height: window.innerHeight - FOOTER_HEIGHT - 2 * SNAP_INSET,
        top: `${(SNAP_INSET / window.innerHeight) * 100}%`,
        left: `${(SNAP_INSET / (window.innerWidth - FOOTER_HEIGHT)) * 100}%`,
      },
    },
  ]);

  // TODO: birthday letter during lunch break tomorrow and that's IT

  // deal with stickers in localforage
  useEffect(() => {
    // localforage.removeItem('ccbirthday-stickers');
    localforage.getItem('ccbirthday-stickers').then((val) => {
      if (val !== null && Array.isArray(val) && val.every((v) => isStickerImageRect(v))) {
        setImgStickers(val);
      }
    });
  }, []);

  // update localforage when stickers change
  useEffect(() => {
    localforage.setItem('ccbirthday-stickers', imgStickers);
  }, [imgStickers]);

  // delete images handler   : )
  useEffect(() => {
    function handleClick() {
      if (deleteImages && stickerHoverId > 0)
        // index+1 instead of just index since we need to ignore the first inset bounding box in the list
        setImgStickers((prev) => [...prev.slice(0, stickerHoverId), ...prev.slice(stickerHoverId + 1)]);
      setStickerHoverId(0);
    }

    window.addEventListener('click', handleClick);

    return () => {
      window.removeEventListener('click', handleClick);
    };
  });

  // generate background elements
  const rayElements = Array(WAVENUMBER)
    .fill(':)')
    .map((_, i) => (
      <div
        className="absolute right-96 rotate-(--rotate-ray) animate-[spin_120s_linear_reverse_infinite]"
        style={
          {
            '--rotate-ray': `${(360 / WAVENUMBER) * i}deg`,
          } as CSSProperties
        }
      >
        <img src={rays} className="opacity-50 scale-115 translate-y-325 " alt="" />
      </div>
    ));

  const waveElements = Array(WAVENUMBER)
    .fill(':)')
    .map((_, i) => (
      <div
        className={`absolute top-50 right-200 animate-[spin_90s_linear_infinite] rotate-(--rotate-wave)`}
        style={
          {
            '--rotate-wave': `${(360 / WAVENUMBER) * i}deg`,
          } as CSSProperties
        }
      >
        <img
          src={wave}
          className="scale-250 animate-float opacity-15"
          style={
            {
              animationDelay: `-${i * 4}s`,
              '--float-offset': '35rem',
            } as CSSProperties
          }
          alt=""
        />
      </div>
    ));

  // convert percentage units to pixels (for snapping comparison)
  function convertToPx(val: string, containerLength: number) {
    return val[val.length - 1] === '%' ? (Number(val.slice(0, -1)) / 100) * containerLength : Number(val.slice(0, -2));
  }

  const posToEdges = useCallback((sticker: Rect, contSize: { width: number; height: number }) => {
    const { width: contWidth, height: contHeight } = contSize;

    const topEdge =
      'top' in sticker
        ? convertToPx(sticker.top, contHeight)
        : contHeight - (convertToPx(sticker.bottom, contHeight) + sticker.height);
    const bottomEdge =
      'bottom' in sticker
        ? convertToPx(sticker.bottom, contHeight)
        : contHeight - (convertToPx(sticker.top, contHeight) + sticker.height);
    const leftEdge =
      'left' in sticker
        ? convertToPx(sticker.left, contWidth)
        : contWidth - (convertToPx(sticker.right, contWidth) + sticker.width);
    const rightEdge =
      'right' in sticker
        ? convertToPx(sticker.right, contWidth)
        : contWidth - (convertToPx(sticker.left, contWidth) + sticker.width);

    return { top: topEdge, bottom: bottomEdge, left: leftEdge, right: rightEdge };
  }, []);

  // checks every edge of every image to see if any snapping can occur
  const checkSnapping = useCallback(
    (currSticker: Rect): SnapPosition => {
      const { width: sWidth, height: sHeight } = currSticker;
      const contSize =
        stickerContRef && stickerContRef.current
          ? stickerContRef.current.getBoundingClientRect()
          : { width: window.innerWidth, height: window.innerHeight - FOOTER_HEIGHT };

      const { width: contWidth, height: contHeight } = contSize;

      const currPosition = posToEdges(currSticker, contSize);

      const currRelPosition: AllPos = {
        top: (currPosition.top / contHeight) * 100,
        bottom: (currPosition.bottom / contHeight) * 100,
        left: (currPosition.left / contWidth) * 100,
        right: (currPosition.right / contWidth) * 100,
      };

      const result: SnapPosition = {
        snap: false,
        newPosition: { ...currRelPosition },
        borders: [],
      };

      const closestSnaps: AllPos = {
        top: Infinity,
        bottom: Infinity,
        left: Infinity,
        right: Infinity,
      };

      function updateSnap(cEdge: 'top' | 'bottom' | 'left' | 'right', cPos: AllPos, ePos: AllPos, contLength: number) {
        const BORDER_SIZE = 16;

        let opp: 'top' | 'bottom' | 'left' | 'right';
        let oppOffset: number; // what to offset the edge by to get the opposite edge's position

        switch (cEdge) {
          case 'top':
            opp = 'bottom';
            oppOffset = sHeight;
            break;
          case 'bottom':
            opp = 'top';
            oppOffset = -sHeight;
            break;
          case 'left':
            opp = 'right';
            oppOffset = sWidth;
            break;
          case 'right':
            opp = 'left';
            oppOffset = -sWidth;
            break;
        }

        // check if the same edges on both the other sticker and this sticker match (snapping parallel)
        if (
          Math.abs(cPos[cEdge] - ePos[cEdge]) < 16 &&
          Math.abs(cPos[cEdge] - ePos[cEdge]) < Math.abs(cPos[cEdge] - closestSnaps[cEdge])
        ) {
          closestSnaps[cEdge] = ePos[cEdge];
          closestSnaps[opp] = contLength - ePos[cEdge] + oppOffset;
          result.snap = true;

          // snap positions (whether its top, left, right, or bottom) relative to the TL corner
          // (i would have just used cEdge as a dynamic key... but typescript didn't like that)
          const snapRelToTop = cEdge === 'top' ? closestSnaps.top : contHeight - closestSnaps.bottom - BORDER_SIZE;
          const snapRelToLeft = cEdge === 'left' ? closestSnaps.left : contWidth - closestSnaps.right - BORDER_SIZE;

          result.borders.push({
            top: cEdge === 'top' || cEdge === 'bottom' ? snapRelToTop : Math.min(cPos.top, ePos.top),
            left: cEdge === 'left' || cEdge === 'right' ? snapRelToLeft : Math.min(cPos.left, ePos.left),
            width:
              cEdge === 'left' || cEdge === 'right'
                ? BORDER_SIZE
                : contWidth -
                  Math.min(closestSnaps.right, cPos.right, ePos.right) -
                  Math.min(closestSnaps.left, cPos.left, ePos.left),
            height:
              cEdge === 'top' || cEdge === 'bottom'
                ? BORDER_SIZE
                : contHeight -
                  Math.min(closestSnaps.bottom, cPos.bottom, ePos.bottom) -
                  Math.min(closestSnaps.top, cPos.top, ePos.top),
            dir: opp,
          });
        }

        // check if opposite edges from the sticker and the other one match (snapping adjacently)
        if (
          Math.abs(cPos[cEdge] - (contLength - ePos[opp])) < 16 &&
          Math.abs(cPos[cEdge] - (contLength - ePos[opp])) < Math.abs(cPos[cEdge] - (contLength - closestSnaps[opp]))
        ) {
          const SNAP_OFFSET = 8; // used for gaps between adjacent stickers : )

          closestSnaps[opp] = ePos[opp] - Math.abs(oppOffset) - SNAP_OFFSET;
          closestSnaps[cEdge] = contLength - ePos[opp] + SNAP_OFFSET;
          result.snap = true;

          const snapRelToTop = cEdge === 'top' ? closestSnaps.top - BORDER_SIZE : contHeight - closestSnaps.bottom;
          const snapRelToLeft = cEdge === 'left' ? closestSnaps.left - BORDER_SIZE : contWidth - closestSnaps.right;

          result.borders.push({
            top: cEdge === 'top' || cEdge === 'bottom' ? snapRelToTop : Math.min(cPos.top, ePos.top),
            left: cEdge === 'left' || cEdge === 'right' ? snapRelToLeft : Math.min(cPos.left, ePos.left),
            width:
              cEdge === 'left' || cEdge === 'right'
                ? BORDER_SIZE
                : contWidth - Math.min(cPos.right, ePos.right) - Math.min(cPos.left, ePos.left),
            height:
              cEdge === 'top' || cEdge === 'bottom'
                ? BORDER_SIZE
                : contHeight - Math.min(cPos.bottom, ePos.bottom) - Math.min(cPos.top, ePos.top),
            dir: cEdge,
          });
        }
      }

      for (const sticker of imgStickers) {
        const sPosition = posToEdges(sticker.rect, contSize);

        updateSnap('top', currPosition, sPosition, contHeight);
        updateSnap('bottom', currPosition, sPosition, contHeight);
        updateSnap('left', currPosition, sPosition, contWidth);
        updateSnap('right', currPosition, sPosition, contWidth);
      }

      const relSnapTop = (closestSnaps.top / contHeight) * 100;
      const relSnapBottom = (closestSnaps.bottom / contHeight) * 100;
      const relSnapLeft = (closestSnaps.left / contWidth) * 100;
      const relSnapRight = (closestSnaps.right / contWidth) * 100;

      result.newPosition = {
        top: relSnapTop === Infinity ? currRelPosition.top : relSnapTop,
        bottom: relSnapBottom === Infinity ? currRelPosition.bottom : relSnapBottom,
        left: relSnapLeft === Infinity ? currRelPosition.left : relSnapLeft,
        right: relSnapRight === Infinity ? currRelPosition.right : relSnapRight,
      };

      return result;
    },
    [imgStickers, posToEdges],
  );

  useEffect(() => {
    const contSize = { width: window.innerWidth, height: window.innerHeight - FOOTER_HEIGHT };
    function checkStickerHover(rect: Rect, stickerInd: number) {
      const { width, height } = contSize;
      const { top, left, bottom, right } = posToEdges(rect, contSize);

      const isHovering =
        deleteImages &&
        left < position.x &&
        position.x < width - right && // make positions relative to top-left corner
        top < position.y &&
        position.y < height - bottom;

      if (isHovering) setStickerHoverId(stickerInd);
    }

    // TODO: debounce?
    for (let i = 0; i < imgStickers.length; i++) {
      checkStickerHover(imgStickers[i].rect, i);
    }
  }, [deleteImages, imgStickers, posToEdges, position.x, position.y, stickerHoverId]);
  return (
    <>
      <div
        id="body"
        className={`flex flex-col ${currUser === 'jerry' && 'bg-linear-180! from-yellow-200! to-orange-400!'} ${isVFXSimple && 'after:invisible before:animate-[scanning_linear_3s_infinite]!'}`}
      >
        <MousePosition value={position}>
          <div className="relative w-screen grow overflow-clip">
            {currUser === 'cc' ? (
              <>
                <div className="" id="bg-elements" aria-hidden>
                  <div className="absolute w-full h-full mix-blend-plus-lighter">
                    <img src={sun} className="absolute scale-125 opacity-50 -top-160 -right-110 blur-3xl" alt="" />
                  </div>
                  <img
                    src={bigStar}
                    role="none"
                    className="absolute -left-56 -bottom-90 w-5xl opacity-10 mix-blend-plus-lighter -rotate-25 animate-wobble"
                  />
                  <img
                    src={bigStar}
                    role="none"
                    className="absolute -top-72 -right-64 w-5xl opacity-10 mix-blend-plus-lighter rotate-160 animate-wobble"
                  />
                  <img src={halftone} className="absolute mix-blend-soft-light -bottom-48 -right-56 w-6xl" alt="" />
                  <div id="bubbles" className={`absolute w-full h-full ${showSignIn && 'brightness-250'}`}>
                    <Bubble top="-50%" left="-10%" width="40%" z={4} />
                    <Bubble top="30%" left="5%" width="20%" z={3} />
                    <Bubble top="40%" left="20%" width="15%" z={1} />
                    <Bubble top="85%" left="30%" width="10%" z={3} />
                    <Bubble top="-5%" left="45%" width="15%" z={4} />
                    <Bubble top="60%" left="65%" width="15%" z={2} />
                    <Bubble top="40%" left="80%" width="8%" z={3} />
                    <Bubble top="70%" left="90%" width="20%" z={5} />
                    <Bubble top="-5%" left="70%" width="20%" z={5} />
                    <Bubble top="75%" left="-10%" width="30%" z={3} />
                  </div>
                  <div className="absolute w-full h-full -top-150 -right-120">
                    <div className="absolute w-full h-full scale-125 top-16 right-40">{rayElements}</div>
                    <div className="absolute w-full h-full right-36 top-12">{waveElements}</div>
                  </div>
                </div>
                <div ref={stickerContRef} id="sticker-imgs" className="absolute w-full h-full">
                  <AnimatePresence>
                    {/* ignore the first image (just the box around the desktop) */}
                    {imgStickers.map(
                      (sImg, i) =>
                        i > 0 && (
                          <DesktopSticker
                            key={`img-sticker-${i}`}
                            sImg={sImg}
                            deletable={deleteImages}
                            hover={stickerHoverId === i}
                          />
                        ),
                    )}
                    {deleteImages && <DeleteCursor hover={stickerHoverId > 0} />}
                  </AnimatePresence>
                </div>
                <div
                  id="center-logo"
                  className="absolute flex flex-col items-center gap-8 -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 w-200 h-128"
                >
                  <div id="logo" className="relative">
                    <img src={logoBubble} className="w-full pt-5.5 pl-5 scale-113 opacity-90" role="none" />
                    <img src={starCurve} className="absolute top-18 left-29 w-142" role="none" />
                    <div className="">
                      <img
                        src={star}
                        className="absolute w-30 transform-gpu -skew-x-25 -skew-y-5 top-6 right-58"
                        role="none"
                      />
                    </div>
                    {/* LOGO TEXT */}
                    <div className="absolute text-medium font-extralight text-[4.5rem] top-19 left-76 tracking-tight -skew-x-15 -skew-y-5">
                      <h1 className="absolute scale-y-90 -skew-x-10">it's</h1>
                      <h1 className="absolute scale-y-90 -skew-x-10 top-11 left-8">almost</h1>
                      <h1 className="absolute scale-y-90 -left-12 -skew-x-10 top-22">your</h1>
                      <div className="absolute flex flex-row top-26 -left-57 text-[12rem] font-pixel mix-blend-hard-light">
                        {'birthday!'.split('').map((letter) => (
                          <div className="relative -mr-5.25" key={letter}>
                            <h2 className="birthday-shadow">{letter}</h2>
                            <h2 data-text={letter} className="birthday-letter">
                              {letter}
                            </h2>
                          </div>
                        ))}
                      </div>
                      {BDAY_DATE.getTime() - currTime.getTime() <= 0 && (
                        <>
                          <motion.div
                            initial={{ scale: 1.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1, transition: { delay: 0.5 } }}
                            className="absolute font-[Comic_Sans_MS] text-orange-950 text-4xl flex items-center justify-center w-60 h-12 bg-[#FBDD96] inset-shadow-[4px_-4px_24px_darkorange]/50 top-20 left-4"
                          >
                            <span className="scale-x-200">is :)</span>
                          </motion.div>
                          <motion.div
                            initial={{ scale: 1.5, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1, transition: { delay: 1 } }}
                            className="absolute font-[Comic_Sans_MS] text-orange-950 text-4xl flex items-center justify-start pl-14 w-60 h-14 bg-[#FBDD96] inset-shadow-[4px_-4px_24px_darkorange]/50 top-72 left-48"
                          >
                            <span className="scale-x-150">today</span>
                            <img src={cake} alt="" className="absolute w-8 right-8" />
                          </motion.div>
                          <div className="absolute left-0 w-16 h-4 origin-left shadow-md opacity-0 shadow-dark/10 animate-size -rotate-24 top-20 bg-light/50 inset-shadow-sm inset-shadow-white" />
                          <div className="absolute w-20 h-4 origin-left shadow-md opacity-0 shadow-dark/10 animate-size left-48 -rotate-22 top-32 bg-light/50 inset-shadow-sm inset-shadow-white" />
                          <div className="absolute h-4 origin-left shadow-md opacity-0 shadow-dark/10 animate-size w-30 left-60 top-70 bg-light/50 inset-shadow-sm inset-shadow-white" />
                        </>
                      )}
                    </div>
                  </div>
                  <Countdown />
                </div>
                <MusicPlayer className="absolute h-72 top-9 left-9 w-2xl" />
                <div className="absolute flex flex-col flex-wrap-reverse items-start justify-start gap-8 isolate w-lg h-128 top-12 right-12">
                  <BirthdAI className={topWindowId === 'bday' ? 'z-20' : ''} moveToTop={() => setTopWindowId('bday')} />
                  <Gallery
                    className={topWindowId === 'photo' ? 'z-20' : ''}
                    moveToTop={() => setTopWindowId('photo')}
                    addImgSticker={(imgSticker: StickerImageRect) => setImgStickers((prev) => [...prev, imgSticker])}
                    stickerCont={stickerContRef}
                    checkStickerSnap={checkSnapping}
                  />
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center w-full h-full">
                <div className="absolute rounded-full bg-radial from-yellow-200 to-orange-500 blur-2xl animate-[ping_5s_linear_alternate_infinite] w-lg aspect-square" />
                <img src={jerry} className="w-30% h-30% animate-[spin_60s_linear_infinite]" alt="" />
                <div className="absolute w-full h-full scale-33 -left-54 top-12">{rayElements}</div>
                <div className="absolute w-full h-full ">{waveElements}</div>
                <div className="absolute flex justify-center font-extrabold text-nowrap opacity-0 top-2/3 text-9xl animate-[fade-in_60s_linear_10s]">
                  <span className="absolute [-webkit-text-stroke:12px_brown] drop-shadow-lg drop-shadow-amber-900">
                    i like cheese
                  </span>
                  <span className="absolute text-white">i like cheese</span>
                </div>
              </div>
            )}
          </div>
        </MousePosition>
        <footer
          className={`bottom-0 flex flex-row w-full h-20 gap-2 p-2 px-4 z-9 ${currUser == 'cc' ? 'bg-medium' : 'bg-amber-700'}`}
        >
          <OSMenu
            currUser={currUser}
            isVFXSimple={isVFXSimple}
            deleteImages={deleteImages}
            toggleDelete={() => setDeleteImages((prev) => !prev)}
            toggleVFX={() => setIsVFXSimple((prev) => !prev)}
            toggleSignIn={() => setShowSignIn((prev) => !prev)}
          />
        </footer>
      </div>
      <LoginScreen
        showSignIn={showSignIn}
        setShowSignIn={setShowSignIn}
        currUser={currUser}
        setCurrUser={setCurrUser}
      />
    </>
  );
}
