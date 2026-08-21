import { useEffect, useState } from 'react';
import bubble from '/assets/bubble.svg';
import useMousePosition, { type position } from '../hooks/useMousePosition';

interface props {
  top: string;
  left: string;
  width?: string;
  z: number;
  delay?: number;
}

export default function Bubble({
  top,
  left,
  z = 1,
  width,
  // delay = 0,
}: props) {
  const mousePosition = useMousePosition();
  const [offset, setOffset] = useState<position>({
    x: 0,
    y: 0,
  });

  useEffect(() => {
    const interval = setInterval(() => {
      setOffset((prev) => {
        return {
          x:
            0.95 * prev.x +
            (0.05 * (mousePosition.x - window.innerWidth / 2)) / 15,
          y:
            0.95 * prev.y +
            (0.05 * (mousePosition.y - window.innerHeight / 2)) / 15,
        };
      });
    }, 16);

    return () => clearTimeout(interval);
  }, [mousePosition.x, mousePosition.y]);

  return (
    <div
      className='absolute animate-float mix-blend-plus-lighter'
      style={
        {
          top: `calc(${top} + ${(offset.y * z) / 4}px)`,
          left: `calc(${left} + ${(offset.x * z) / 4}px)`,
          zIndex: z,
          width: width || 'auto',
          // zIndex: z,
          // '--delay': `${delay * 200}ms`,
          '--float-start': `-${1 / z}rem`,
          '--float-end': `${1 / z}rem`,
        } as React.CSSProperties
      }
    >
      <img
        src={bubble}
        alt=''
        className='w-full opacity-10 aspect-square'
        style={{
          filter: `blur(${2 * Math.abs(4 - z)}px)`,
        }}
      />
    </div>
  );
}
