import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import useMousePosition from '../hooks/useMousePosition';
import { AnimatePresence, motion } from 'motion/react';

interface props {
  windowTopPercent: number;
  windowLeftPercent: number;
  windowWidth: string;
  windowHeight: string;
  icon: string;
  name: string;
  className: string;
  children: ReactNode;
}

export default function DesktopIcon({
  windowTopPercent,
  windowLeftPercent,
  windowWidth,
  windowHeight,
  icon,
  name,
  className,
  children,
}: props) {
  const [showWindow, setShowWindow] = useState(false);
  const [hasExited, setHasExited] = useState(false);
  const [{ top, left }, setPosition] = useState({ top: windowTopPercent, left: windowLeftPercent });
  const [clicked, setClicked] = useState(false);
  const [isMovingWindow, setIsMovingWindow] = useState(false);

  const { x: mouseX, y: mouseY } = useMousePosition();
  const [{ initX, initY }, setInitPos] = useState({ initX: 0, initY: 0 });

  useEffect(() => {
    const doubleClickTimeout = setTimeout(() => setClicked(false), 250);

    return () => clearTimeout(doubleClickTimeout);
  }, [clicked]);

  const menubarIconVariants = {
    initial: { opacity: 0, translateY: '2rem' },
    animate: { opacity: 1, translateY: 0 },
    exit: { opacity: 0, translateY: '2rem' },
  };

  return (
    <>
      <button
        onClick={() => {
          if (clicked) {
            setShowWindow(true);
            setHasExited(false);
          } else setClicked(true);
        }}
        className="flex flex-col items-center justify-center p-4 transition-colors w-36 h-36 rounded-xl hover:bg-light/50 bg-blend-hard-light"
      >
        <img src={icon} alt="" />
        <span className="text-2xl text-medium font-pixel">{name}</span>
      </button>
      {showWindow &&
        createPortal(
          <div
            style={{
              top: isMovingWindow ? `${top + ((mouseY - initY) / window.innerHeight) * 100}%` : `${top}%`,
              left: isMovingWindow ? `${left + ((mouseX - initX) / window.innerWidth) * 100}%` : `${left}%`,
            }}
            className="absolute z-10 flex flex-col gap-2 p-3 pt-0 shadow-2xl text-dark shadow-dark/50 grow-0 basis-0 rounded-2xl window"
          >
            <div
              onMouseDown={(e) => {
                e.preventDefault();
                setIsMovingWindow(true);
                setInitPos({ initX: mouseX, initY: mouseY });
              }}
              onMouseUp={() => {
                setPosition((prev) => ({
                  top: prev.top + ((mouseY - initY) / window.innerHeight) * 100,
                  left: prev.left + ((mouseX - initX) / window.innerWidth) * 100,
                }));
                setIsMovingWindow(false);
              }}
              className="flex flex-row justify-end h-8 shrink"
            >
              <div className="*:w-20 *:h-full *:hover:brightness-110 *:active:brightness-75 *:border-medium font-pixel text-2xl text-dark">
                <button className="border-r border-2 rounded-bl-2xl bg-linear-180 from-40% to-70% from-[#89ede7] to-[#4ab1ac]">
                  -
                </button>
                <button className="border-x-0 border-2 bg-linear-180 from-40% to-70% from-[#68e8df] to-[#27908b]">
                  O
                </button>
                <button
                  onClick={() => setShowWindow(false)}
                  className="border-l border-2 rounded-br-2xl bg-linear-180 from-40% to-70% from-[#3bc9c0] to-[#246f6a]"
                >
                  X
                </button>
              </div>
            </div>
            <div
              style={{ width: windowWidth, height: windowHeight }}
              className="relative flex flex-col overflow-clip bubble bg-cyan-100/60 rounded-xl"
            >
              {children}
            </div>
          </div>,
          document.body,
        )}
      {!hasExited &&
        createPortal(
          <AnimatePresence>
            {showWindow && (
              <motion.div
                variants={menubarIconVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                onAnimationComplete={(d) => {
                  if (d === 'exit') setHasExited(false);
                }}
                className="flex items-center justify-center w-auto h-full rounded-lg aspect-11/10 overflow-clip desktop-item"
              >
                <img src={icon} className="h-full active:translate-y-4" alt="" />
              </motion.div>
            )}
          </AnimatePresence>,
          document.querySelector('footer>slot')!,
        )}
    </>
  );
}
