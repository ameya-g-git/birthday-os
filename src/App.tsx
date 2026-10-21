import { AnimatePresence, motion } from 'motion/react';
import { useState, type CSSProperties } from 'react';

import logoBubble from '/assets/img/bg/bubble_logo.svg';
import starCurve from '/assets/img/bg/star_curve.svg';
import star from '/assets/img/bg/star.svg';
import bigStar from '/assets/img/bg/big_star.png';
import halftone from '/assets/img/bg/halftone.png';
import sun from '/assets/img/bg/sun.png';
import wave from '/assets/img/bg/radial_wave.png';
import rays from '/assets/img/bg/radial_ray.png';
import bdayOS from '/assets/img/bg/bdayos.png';
import jerry from '/assets/img/chatbot/jerry.png';

import useMousePosition from './hooks/useMousePosition';
import { MousePosition } from './context/MousePosition';
import Bubble from './components/Bubble';
import Countdown from './components/Countdown';
import MusicPlayer from './components/MusicPlayer';
import BirthdAI from './components/BirthdAI';
import OSMenu from './components/OSMenu';
import Gallery from './components/Gallery';
import LoginScreen from './components/LoginScreen';

export default function App() {
  const wavenumber = 20; // heh
  const position = useMousePosition();

  const [showOSMenu, setShowOSMenu] = useState(false);
  const [currUser, setCurrUser] = useState<'cc' | 'jerry'>('cc');
  const [showSignIn, setShowSignIn] = useState(false);
  const [isVFXSimple, setIsVFXSimple] = useState(true);

  const rayElements = Array(wavenumber)
    .fill(':)')
    .map((_, i) => (
      <div
        className="absolute right-96 rotate-(--rotate-ray) animate-[spin_120s_linear_reverse_infinite]"
        style={
          {
            '--rotate-ray': `${(360 / wavenumber) * i}deg`,
          } as CSSProperties
        }
      >
        <img src={rays} className="opacity-50 scale-115 translate-y-325 " alt="" />
      </div>
    ));

  const waveElements = Array(wavenumber)
    .fill(':)')
    .map((_, i) => (
      <div
        className={`absolute top-50 right-200 animate-[spin_90s_linear_infinite] rotate-(--rotate-wave)`}
        style={
          {
            '--rotate-wave': `${(360 / wavenumber) * i}deg`,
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

  return (
    <>
      <div
        id="body"
        className={`${currUser === 'jerry' && 'bg-linear-180! from-yellow-200! to-orange-400!'} ${isVFXSimple && 'after:invisible before:animate-[scanning_linear_3s_infinite]!'}`}
      >
        <MousePosition value={position}>
          <div className="relative w-screen h-screen overflow-clip">
            {currUser === 'cc' ? (
              <>
                <div className="" id="bg-elements" aria-hidden>
                  <div className="absolute w-full h-full mix-blend-plus-lighter">
                    <img src={sun} className="absolute scale-125 opacity-50 -top-160 -right-110 blur-3xl" alt="" />
                  </div>
                  <img
                    src={bigStar}
                    role="none"
                    className="absolute -left-56 -bottom-60 w-5xl opacity-10 mix-blend-plus-lighter -rotate-25 animate-wobble"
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
                    {waveElements}
                  </div>
                </div>
                <div
                  id="center-logo"
                  className="absolute flex flex-col items-center gap-8 -translate-x-1/2 -translate-y-1/2 left-1/2 top-19/40 w-200 h-128"
                >
                  <div id="logo" className="relative">
                    <img src={logoBubble} className="w-full pt-5.5 pl-6 scale-113 opacity-70" role="none" />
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
                            <motion.h2 className="birthday-shadow">{letter}</motion.h2>
                            <h2 data-text={letter} className="birthday-letter">
                              {letter}
                            </h2>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Countdown />
                </div>
                <div id="sticker-imgs" className="absolute w-full h-full">
                  {/* <motion.div layout layoutId="img-sticker" className="w-60 h-60"></motion.div> */}
                </div>
                <MusicPlayer className="absolute h-72 top-9 left-9 w-2xl" />
                <div className="absolute flex flex-col flex-wrap-reverse items-start justify-start gap-8 w-lg h-128 top-12 right-12">
                  <BirthdAI />
                  <Gallery />
                </div>
                <div id="sticker-drag"></div>
              </>
            ) : (
              // TODO: create jerry's desktop (insanely low effort and animation spam)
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
          className={`absolute bottom-0 flex flex-row w-full h-20 gap-2 p-2 px-4 z-9 ${currUser == 'cc' ? 'bg-medium' : 'bg-amber-700'}`}
        >
          <button
            onClick={() => setShowOSMenu((prev) => !prev)}
            className="flex items-center justify-center h-full p-2 mr-12 rounded-full aspect-square overflow-clip desktop-item"
          >
            <img
              src={bdayOS}
              className={`${currUser === 'jerry' && 'hue-rotate-220 saturate-200'}`}
              alt="OS Icon for "
            />
          </button>
          <AnimatePresence>
            {showOSMenu && (
              <OSMenu
                currUser={currUser}
                isVFXSimple={isVFXSimple}
                toggleVFX={() => setIsVFXSimple((prev) => !prev)}
                toggleSignIn={() => setShowSignIn((prev) => !prev)}
              />
            )}
          </AnimatePresence>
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
