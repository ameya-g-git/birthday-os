import { type Variants, AnimatePresence, motion } from 'motion/react';
import { useState, useContext, useCallback, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MousePosition } from '../context/MousePosition';
import { useKeyPress } from '../hooks/useKeyPress';

interface StickerImageProps {
  src: string;
  name: string;
  scaleFactor: number;
  imgDirection: 'left' | 'right' | 'drag';
  setImgDirection: (dir: 'left' | 'right' | 'drag') => void;
}

export default function StickerImage({ src, name, scaleFactor, imgDirection, setImgDirection }: StickerImageProps) {
  const [isDragging, setIsDragging] = useState(false);

  const { x: mouseX, y: mouseY } = useContext(MousePosition);
  const [{ initX, initY }, setInitPos] = useState({ initX: 0, initY: 0 });
  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });
  const [{ offsetX, offsetY }, setCursorOffset] = useState({ offsetX: 0, offsetY: 0 });

  const [canStick, setCanStick] = useState(false);

  const isDragDistanceSmall = useCallback(() => {
    const dist = (mouseX - initX) ** 2 + (mouseY - initY) ** 2;
    return dist < 40000; // if drag is less than 1000px, drag radius is too small for action
  }, [initX, initY, mouseX, mouseY]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      setCanStick(!isDragDistanceSmall());
    }, 16);

    return () => clearTimeout(timeout);
  }, [isDragDistanceSmall, mouseX, mouseY, canStick]);

  // offset[X|Y] is used to measure the cursor's offset from the top left corner of the img
  // since the image will be changing stacking contexts, this value is necessary to keep the img in the same absolute position

  const previewVariants: Variants = {
    start: (direction: 'left' | 'right' | 'drag') => {
      if (direction === 'drag') return { translateX: 0, scale: 0.8, rotate: 0, opacity: 0 };
      else
        return {
          translateX: direction === 'right' ? '8rem' : '-8rem',
          scale: 0.8,
          rotate: direction === 'right' ? '6deg' : '-6deg',
          opacity: 0,
        };
    },
    center: { translateX: 0, scale: 1, rotate: 0, opacity: 1 },
    end: (direction: 'left' | 'right' | 'drag') => {
      if (direction === 'drag') return { scale: 1 };
      else
        return {
          translateX: direction === 'right' ? '-8rem' : '8rem',
          scale: 1,
          rotate: direction === 'right' ? '-6deg' : '6deg',
          opacity: 0,
        };
    },
  };

  const stickerVariants: Variants = {
    start: { border: '4px solid white', scale: 1 },
    animate: { border: 'none', scale: isDragDistanceSmall() ? 1.1 : scaleFactor + 0.1 },
    end: (canStick: boolean) => ({
      border: '4px solid white',
      scale: canStick ? scaleFactor : 2,
      opacity: canStick ? 1 : 0,
      transition: { ease: 'backOut', duration: 0.5 },
    }),
  };

  useKeyPress('Escape', () => setIsDragging(false));

  // // mouseY + offsetY means the image has its same absolute position regardless of where the mouse clicks
  // // if the drag distance is large enough, the image is offset by (-1/2 * size difference)
  // so the image resizes from the center instead of the top-left
  // const dragImgTop = `calc(${mouseY + offsetY}px - ${isDragDistanceSmall() ? '0px' : `(${maxHeight} - ${imgSize.height}px) / 2`})`;
  // const dragImgLeft = `calc(${mouseX + offsetX}px - ${isDragDistanceSmall() ? '0px' : `(${maxWidth} - ${imgSize.width}px) / 2`})`;

  return (
    <>
      {!(isDragDistanceSmall() && isDragging) ? (
        <AnimatePresence custom={imgDirection} mode="popLayout">
          <motion.img
            layout="size"
            layoutId={`img-drag`}
            key={`photo-${name}`}
            draggable={false}
            custom={imgDirection}
            variants={previewVariants}
            initial="start"
            animate="center"
            exit="end"
            src={src}
            className="z-10 object-contain w-auto h-full max-w-full max-h-full transition-shadow border-8 border-white shadow-lg active:shadow-dark/25 active:shadow-xl shadow-dark/50"
            onMouseDown={(e) => {
              const { top, left, width, height } = e.currentTarget.getBoundingClientRect();

              setInitPos({ initX: mouseX, initY: mouseY });
              setCursorOffset({ offsetX: left - mouseX, offsetY: top - mouseY });
              setImgSize({ width, height });

              setIsDragging(true);
              setImgDirection('drag');
            }}
            alt=""
          />
        </AnimatePresence>
      ) : (
        <div key={'img-sticker'} className="w-full h-full" />
      )}
      {/* 
        why the hell does this not work
        for some reason, updating layoutId by state is not working???
      */}
      {createPortal(
        <AnimatePresence custom={canStick}>
          {isDragging && (
            <motion.img
              layout
              layoutId={`img-sticker`}
              className="fixed z-20"
              variants={stickerVariants}
              custom={canStick}
              initial="start"
              animate="animate"
              exit="end"
              transition={{ ease: 'circOut' }}
              onMouseUp={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!isDragDistanceSmall()) setCanStick('sticker');
                setIsDragging(false);
              }}
              style={{
                top: mouseY + offsetY,
                left: mouseX + offsetX,
                width: imgSize.width,
                height: imgSize.height,
              }}
              src={src}
              alt=""
            />
          )}
        </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
