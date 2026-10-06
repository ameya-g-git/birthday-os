import { AnimatePresence, motion } from 'motion/react';
import { type CSSProperties } from 'react';

import logoBubble from '/assets/bubble_logo.svg';
import starCurve from '/assets/star_curve.svg';
import star from '/assets/star.svg';
import bigStar from '/assets/big_star.png';
import halftone from '/assets/halftone.png';
import sun from '/assets/sun.png';
import wave from '/assets/radial_wave.png';
import rays from '/assets/radial_ray.png';

import Bubble from './components/Bubble';
import Countdown from './components/Countdown';
import MusicPlayer from './components/MusicPlayer';
import BirthdAI from './components/BirthdAI';
import useMousePosition from './hooks/useMousePosition';
import { MousePosition } from './context/MousePosition';

export default function App() {
  // TODO: reorganize imports
  const wavenumber = 20; // heh
  const position = useMousePosition();

  return (
    <MousePosition value={position}>
      <div className="relative w-screen h-screen overflow-clip">
        <div id="bg-elements" aria-hidden>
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
          <div id="bubbles" className="absolute w-full h-full">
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
            {Array(wavenumber)
              .fill(':)')
              .map((_, i) => {
                return (
                  <div key={'sun' + i}>
                    <div
                      className="absolute top-50 right-200 animate-[spin_90s_linear_infinite] rotate-(--rotate-wave)"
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
                  </div>
                );
              })}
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
              <img src={star} className="absolute w-30 transform-gpu -skew-x-25 -skew-y-5 top-6 right-58" role="none" />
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
        <MusicPlayer className="absolute h-72 top-16 left-16 w-2xl" />
        <div className="absolute flex flex-col flex-wrap-reverse items-start justify-start w-lg h-128 top-12 right-12">
          <BirthdAI />
        </div>
      </div>
      <footer className="absolute bottom-0 flex flex-row w-full h-20 z-9 bg-medium">
        <AnimatePresence>{/* for the desktop icons spawned */}</AnimatePresence>
      </footer>
    </MousePosition>
  );
}
