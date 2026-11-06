import { useState, useCallback, useEffect, useContext, memo } from 'react';
import clsx from 'clsx';

import bubble from '/assets/img/bg/bubble.svg';

import { type position } from '../hooks/useMousePosition';
import { MousePosition } from '../context/MousePosition';

interface props {
  top: string;
  left: string;
  width?: string;
  z: number;
  delay?: number;
  // offset: position;
}

const Bubble = memo(({ top, left, z = 1, width }: props) => {
  const mousePosition = useContext(MousePosition);
  const [offset, setOffset] = useState<position>({
    x: 0,
    y: 0,
  });
  const callback = useCallback(() => {
    setOffset((prev) => {
      const newX = 0.95 * prev.x + (0.05 * (mousePosition.x - window.innerWidth / 2)) / 15;
      const newY = 0.95 * prev.y + (0.05 * (mousePosition.y - window.innerHeight / 2)) / 15;
      return {
        x: Math.abs(newX - prev.x) < 0.1 ? prev.x : newX,
        y: Math.abs(newY - prev.y) < 0.1 ? prev.y : newY,
      };
    });
  }, [mousePosition.x, mousePosition.y]);

  useEffect(() => {
    const interval = setInterval(callback, 16);

    return () => {
      clearInterval(interval);
    };
  }, [callback]);

  const bubbleFloatClasses = clsx({
    'absolute animate-float mix-blend-plus-lighter': true,
    '[--float-length:0.5rem]': z < 2,
    '[--float-length:1.5rem]': 2 <= z && z < 4,
    '[--float-length:3rem]': 4 <= z && z < 6,
  });

  return (
    <div
      className={bubbleFloatClasses}
      style={
        {
          top: `calc(${top} + ${(offset.y * z) / 4}px)`,
          left: `calc(${left} + ${(offset.x * z) / 4}px)`,
          // top: `${top}`,
          // left: `${left}`,
          // zIndex: z,
          width: width || 'auto',
          // ['--float-length']: `-${z / 3}rem`,
          testing: '3px',
        } as React.CSSProperties
      }
    >
      <img
        src={bubble}
        alt=""
        className="w-full opacity-10 aspect-square"
        style={{
          filter: `blur(${2 * Math.abs(4 - z)}px)`,
        }}
      />
    </div>
  );
});

export default Bubble;
