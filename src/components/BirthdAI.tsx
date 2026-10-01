import { useState } from 'react';
import DesktopIcon from './DesktopIcon';
import birthdai from '/assets/birthdai.png';
import ccIcon from '/assets/cc_icon.png';
import msgHeader from '/assets/messengerheader.png';
import Button from './Button';

export default function BirthdAI() {
  const [showLLMDisclaimer, setShowLLMDisclaimer] = useState(false);

  return (
    <DesktopIcon
      windowTopPercent={25}
      windowLeftPercent={50}
      windowWidth="25rem"
      windowHeight="40rem"
      icon={birthdai}
      name="birthdAI.exe"
      className=""
    >
      <div className="relative flex flex-row w-full h-48 gap-4 p-4 bg-teal-100 shrink-0 bubble overflow-clip">
        <img
          src={msgHeader}
          className="absolute left-0 scale-150 top-4 opacity-70 brightness-120 mix-blend-darken"
          alt=""
        />
        <div className="h-full p-2 shadow-lg z-2 window aspect-square rounded-2xl shadow-medium/50">
          <img src={birthdai} className="bubble rounded-xl" alt="" />
        </div>
        <div className="flex flex-col justify-center gap-3 pr-8 z-1 text-dark">
          <div className="flex flex-col">
            <span className="-mb-1 text-3xl">birthdAI</span>
            {/* TODO: add little online indicator thing for the funsies */}
            <span className="text-sm text-dark/50">(available)</span>
          </div>
          <hr />
          <span className="relative leading-tight text-md">
            all text was written with{' '}
            <a
              onMouseEnter={() => setShowLLMDisclaimer(true)}
              onMouseLeave={() => setShowLLMDisclaimer(false)}
              className="underline"
              href="#"
            >
              a LLM
            </a>
            <div
              className={`absolute top-6/5 -left-2 text-nowrap flex items-center justify-center w-fit p-3 text-sm bubble rounded-[1.25rem] transition-opacity ${showLLMDisclaimer ? 'opacity-100' : 'opacity-0'}`}
            >
              a&nbsp;<strong>L</strong>ot of&nbsp;<strong>L</strong>ove for&nbsp;<strong>M</strong>y girlfriend : )
            </div>
          </span>
        </div>
      </div>
      <div className="relative flex flex-col w-full overflow-y-scroll scrollbar-track-light scrollbar-thin grow">
        <div className="min-h-32 shrink-0 flex flex-row gap-4 p-6 bg-linear-0 to-[#c2fcf5] from-[#ace6e0] ">
          <div className="w-16 h-16 shadow-xl window rounded-xl overflow-clip shrink-0">
            <img src={birthdai} className="bubble" alt="" />
          </div>
          <span className="leading-tight h-fit ">
            Quam a tempora veniam et delectus ullam. Impedit autem maiores soluta qui ab sed. Sunt ut explicabo vel
            autem rerum. Neque sed laboriosam velit adipisci voluptas ratione rerum. Saepe eum minima quidem ut.
          </span>
        </div>
        <div className="min-h-32 shrink-0 flex flex-row gap-4 p-6 bg-linear-0 to-cyan-100 from-[#c0e1de] ">
          <div className="w-16 h-16 shadow-xl window rounded-xl overflow-clip shrink-0">
            <img src={ccIcon} className="bubble bg-cyan-100/30" alt="" />
          </div>
          <span className="leading-tight h-fit">
            Quam a tempora veniam et delectus ullam. Impedit autem maiores soluta qui ab sed. Sunt ut explicabo vel
            autem rerum. Neque sed laboriosam velit adipisci voluptas ratione rerum. Saepe eum minima quidem ut.
          </span>
        </div>
        <div className="min-h-32 shrink-0 flex flex-row gap-4 p-6 bg-linear-0 to-[#c2fcf5] from-[#ace6e0] ">
          <div className="w-16 h-16 shadow-xl window rounded-xl overflow-clip shrink-0">
            <img src={birthdai} className="bubble" alt="" />
          </div>
          <span className="leading-tight h-fit ">
            Quam a tempora veniam et delectus ullam. Impedit autem maiores soluta qui ab sed. Sunt ut explicabo vel
            autem rerum. Neque sed laboriosam velit adipisci voluptas ratione rerum. Saepe eum minima quidem ut.
          </span>
        </div>
      </div>
      <div className="bottom-0 z-1 text-dark gap-2 flex flex-row w-full p-3 shadow-[0px_-3px_8px_var(--dark)]/25 bg-cyan-100">
        <textarea
          wrap="soft"
          placeholder="type a message here!"
          className="w-full leading-tight h-full min-h-16 max-h-32 p-2 resize-y wrap-break-word bg-[#efffff] inset-shadow-[0px_2px_4px_var(--dark)]/25 rounded-xl"
          name=""
          id=""
        />
        <Button className="w-20 h-full" onClick={() => {}}>
          send
        </Button>
      </div>
    </DesktopIcon>
  );
}
