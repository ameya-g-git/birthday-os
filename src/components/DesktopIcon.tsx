import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import useMousePosition from '../hooks/useMousePosition';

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
  const [{ top, left }, setPosition] = useState({ top: windowTopPercent, left: windowLeftPercent });
  const [clicked, setClicked] = useState(false);
  const [isMovingWindow, setIsMovingWindow] = useState(false);

  const { x: mouseX, y: mouseY } = useMousePosition();
  const [{ initX, initY }, setInitPos] = useState({ initX: 0, initY: 0 });

  useEffect(() => {
    const doubleClickTimeout = setTimeout(() => setClicked(false), 250);

    return () => clearTimeout(doubleClickTimeout);
  }, [clicked]);

  // when mouse is down on the main area, start tracking its offset from that initial point
  // while its down, update the window position based on that offset
  // when the mouse is up, stop tracking offset and keep the window where it is

  // boolean to track if mouse is down: if it's true, set window postion to top + offset, if false, set to just top
  // initMousePosition to track the initial point
  // so we don't need a separate offset state? can just be calculated from curr - init

  return (
    <>
      <button
        onClick={() => {
          if (clicked) setShowWindow(true);
          else setClicked(true);
        }}
        className="flex flex-col items-center justify-center transition-colors w-36 h-36 rounded-xl hover:bg-light/50 bg-blend-hard-light"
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
              width: windowWidth,
              height: windowHeight,
            }}
            className="absolute z-10 flex flex-col gap-2 p-3 pt-0 shadow-2xl shadow-dark/50 grow-0 basis-0 rounded-2xl window"
          >
            <div
              onMouseDown={() => {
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
            <div className="relative bubble bg-cyan-100/60 rounded-xl grow">{children}</div>
          </div>,
          document.body,
        )}
    </>
  );
}
