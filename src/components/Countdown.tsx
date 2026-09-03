import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import clsx from 'clsx';

export default function Countdown() {
  const BIRTHDAY_YIPPEE = new Date(2026, 10, 16, 0, 0, 0);

  const SECOND = 1000; // milliseconds
  const MINUTE = 60 * SECOND;
  const HOUR = 60 * MINUTE;
  const DAY = 24 * HOUR;

  function generateCountdownList(): string[] {
    let tempTimeLeft = BIRTHDAY_YIPPEE.getTime() - new Date().getTime();

    const days = Math.floor(tempTimeLeft / DAY);
    tempTimeLeft -= days * DAY;
    const hrs = Math.floor(tempTimeLeft / HOUR);
    tempTimeLeft -= hrs * HOUR;
    const mins = Math.floor(tempTimeLeft / MINUTE);
    tempTimeLeft -= mins * MINUTE;
    const secs = Math.floor(tempTimeLeft / SECOND);

    return [days, hrs, mins, secs].map((e) => String(e).padStart(2, '0'));
  }

  const [clock, setClock] = useState<string[]>(generateCountdownList());
  const denoms = ['days', 'hrs.', 'mins.', 'secs.'];

  useEffect(() => {
    const interval = setInterval(() => {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
      setClock(generateCountdownList());
    }, 1000);

    return () => clearInterval(interval);
  });

  const containerStyles = clsx(
    'relative flex flex-col items-center h-full text-2xl italic font-normal grow text-dark ',
  );

  const timerStyles = clsx(
    'bubble w-28 h-full flex items-center justify-center rounded-3xl transition-transform ',
  );

  const textStyles = clsx(
    'bg-linear-to-b from-[#087d7b] to-dark pr-2.5 font-clock not-italic text-[2.75rem] text-transparent bg-clip-text ',
  );

  // TODO: add little bubbles popping off of these guys when they squeeze (more bubbles the higher the time increment is)
  return (
    <div className='relative flex flex-row items-center gap-2 text-dark text-[2.75rem] min-h-24 font-sans font-bold '>
      {clock.map((elem, i) => (
        <>
          <div className={containerStyles}>
            <motion.div
              initial={{ scaleX: 1.2, scaleY: 0.8 }}
              animate={{
                scaleX: 1,
                scaleY: 1,
                transition: {
                  type: 'spring',
                  stiffness: 4000,
                  damping: 100,
                  mass: 10 + i * 5,
                },
              }}
              className={`${timerStyles} ${i === 0 && 'rounded-l-4xl'} ${i === 3 && 'rounded-r-4xl'}`}
              key={elem}
            >
              <div className={textStyles}>{elem}</div>
            </motion.div>
            <span className='absolute top-13/12'>{denoms[i]}</span>
          </div>
          {i < 3 && ':'}
        </>
      ))}
    </div>
  );
}
