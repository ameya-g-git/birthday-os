import { type Variants, AnimatePresence, motion } from 'motion/react';
import { useState, useContext, useCallback, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { MousePosition } from '../context/MousePosition';
import { useKeyPress } from '../hooks/useKeyPress';
import type { Rect, SnapPosition, StickerImageRect, stickerPosition } from '../types/StickerImageRect';

import dragArrow from '/assets/img/gallery/dragarrow.svg';

interface StickerImageProps {
  src: string;
  name: string;
  className?: string;
  scaleFactor: number;
  imgDirection: 'left' | 'right' | 'drag';
  setImgDirection: (dir: 'left' | 'right' | 'drag') => void;
  addImgSticker: (imgSticker: StickerImageRect) => void;
  stickerContSize: {
    width: number;
    height: number;
  };
  checkSnapping: (si: Rect) => SnapPosition;
}

export default function StickerImage({
  src,
  name,
  className,
  scaleFactor,
  imgDirection,
  setImgDirection,
  addImgSticker,
  stickerContSize,
  checkSnapping,
}: StickerImageProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [firstDrag, setFirstDrag] = useState(false);

  if (isDragging && !firstDrag) setFirstDrag(true);

  // used so that while sticker is exiting (not being placed), the user can't still put it down during the animation
  const [isStickerExiting, setIsStickerExiting] = useState(false);
  const isExitingRef = useRef(isStickerExiting); // using a ref since sometimes the state can be stale when letting go of mouse

  const { x: mouseX, y: mouseY } = useContext(MousePosition);
  const [{ initX, initY }, setInitPos] = useState({ initX: 0, initY: 0 });
  const [{ stickerTopPercent, stickerLeftPercent }, setStickerPos] = useState({
    stickerTopPercent: 0,
    stickerLeftPercent: 0,
  });
  const [imgSize, setImgSize] = useState({ width: 0, height: 0 });

  const isDragDistanceSmall = useCallback(() => {
    const dist = (mouseX - initX) ** 2 + (mouseY - initY) ** 2;
    return dist < 40000 / scaleFactor; // if drag is less than some amount, drag radius is too small for action
  }, [initX, initY, mouseX, mouseY, scaleFactor]);

  // variants for the preview image, changes animations on drag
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
    end: (direction: 'left' | 'right' | 'drag') => ({
      translateX: direction === 'right' ? '-8rem' : '8rem',
      scale: 1,
      rotate: direction === 'right' ? '-6deg' : '6deg',
      opacity: 0,
    }),
  };

  const stickerVariants: Variants = {
    start: {
      border: '4px solid white',
      scale: 1,
      backgroundColor: 'color-mix(in oklab, var(--light) 30%, transparent)',
    },
    animate: {
      border: 'none',
      scale: isDragDistanceSmall() ? 1.1 : scaleFactor * 1.05,
      backgroundColor: 'color-mix(in oklab, var(--light) 30%, transparent)',
    },
    end: (sticking: boolean) => ({
      border: 'none',
      scale: sticking ? scaleFactor : scaleFactor * 0.5,
      opacity: sticking ? 1 : 0,
      backgroundColor: 'transparent',
      transition: { ease: 'backOut', duration: 0.5 },
    }),
  };

  useKeyPress('Escape', () => {
    setIsStickerExiting(true);
    setIsDragging(false);
  });

  useEffect(() => {
    isExitingRef.current = isStickerExiting;
  }, [isStickerExiting]);

  const canStick = !isStickerExiting && !isDragDistanceSmall();

  // calculating the offset of the image based on cursor position (inspired by DesktopItem's functionality)
  const offsetXPercent = ((mouseX - initX) / stickerContSize.width) * 100;
  const offsetYPercent = ((mouseY - initY) / stickerContSize.height) * 100;

  const stickerTopAdjustedSpeed = isDragging
    ? `${stickerTopPercent + offsetYPercent * (isDragDistanceSmall() ? 0.1 : 1)}%`
    : `${stickerTopPercent}%`;

  const stickerLeftAdjustedSpeed = isDragging
    ? `${stickerLeftPercent + offsetXPercent * (isDragDistanceSmall() ? 0.1 : 1)}%`
    : `${stickerLeftPercent}%`;

  // used to calculate the relative distance between congruent edges after being scaled
  // if the scale factor is 1 + n, then the object's height has increased by (n * height)
  // since each edge grows equally from the center, the change in their position (height) is just half of this
  const RELATIVE_SIZE_DIFFERENCE = (scaleFactor - 1) / 2;

  const newStickerTopPercent =
    stickerTopPercent - RELATIVE_SIZE_DIFFERENCE * (imgSize.height / stickerContSize.height) * 100 + offsetYPercent;
  const newStickerLeftPercent =
    stickerLeftPercent - RELATIVE_SIZE_DIFFERENCE * (imgSize.width / stickerContSize.width) * 100 + offsetXPercent;

  // take the top/left %, add the image height/width in %, and subtract from 100 to get the bottom/right %
  const newStickerBottomPercent =
    100 - (newStickerTopPercent + ((imgSize.height * scaleFactor) / stickerContSize.height) * 100);
  const newStickerRightPercent =
    100 - (newStickerLeftPercent + ((imgSize.width * scaleFactor) / stickerContSize.width) * 100);

  const currStickerRect: Rect = {
    top: `${newStickerTopPercent}%`,
    left: `${newStickerLeftPercent}%`,
    width: imgSize.width * scaleFactor,
    height: imgSize.height * scaleFactor,
  };

  const snapPosition = checkSnapping(currStickerRect);
  const stickerSnapTop =
    snapPosition.newPosition.top + RELATIVE_SIZE_DIFFERENCE * (imgSize.height / stickerContSize.height) * 100;
  const stickerSnapLeft =
    snapPosition.newPosition.left + RELATIVE_SIZE_DIFFERENCE * (imgSize.width / stickerContSize.width) * 100;

  return (
    <>
      <AnimatePresence>
        {!firstDrag && (
          <motion.img
            key="dragarrow"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.2, ease: 'easeOut' } }}
            src={dragArrow}
            className="absolute -translate-x-1/2 top-2 left-1/2"
            alt=""
          />
        )}
      </AnimatePresence>
      {!(isDragDistanceSmall() && isDragging) ? (
        <AnimatePresence custom={imgDirection} mode="popLayout">
          <motion.img
            layout="size"
            key={`photo-${name}`}
            draggable={false}
            custom={imgDirection}
            variants={previewVariants}
            initial="start"
            animate="center"
            exit="end"
            src={src}
            className={`${className} [user-drag:none] z-10 transition-[scale,box-shadow,background-color] hover:scale-105 user- hover:bg-light/30 object-contain w-auto h-full max-w-full max-h-full border-8 border-white shadow-lg cursor-pointer active:shadow-dark/25 active:shadow-xl shadow-dark/50`}
            onMouseDown={(e) => {
              const { top, left, width, height } = e.currentTarget.getBoundingClientRect();

              setInitPos({ initX: mouseX, initY: mouseY });
              setStickerPos({
                stickerTopPercent: (top / stickerContSize.height) * 100,
                stickerLeftPercent: (left / stickerContSize.width) * 100,
              });
              setImgSize({ width, height });

              setIsDragging(true);
              setImgDirection('drag');
            }}
            alt=""
          />
        </AnimatePresence>
      ) : (
        <div key={'img-sticker'} style={{ ...imgSize }} />
      )}
      {createPortal(
        <AnimatePresence custom={canStick}>
          {isDragging && (
            <motion.img
              layout
              layoutId={`img-sticker`}
              className="absolute z-30"
              variants={stickerVariants}
              initial="start"
              animate="animate"
              exit="end"
              transition={{ ease: 'circOut' }}
              onMouseUp={() => {
                let stickerPosition: stickerPosition;

                let stickerTop = newStickerTopPercent;
                let stickerBottom = newStickerBottomPercent;
                let stickerLeft = newStickerLeftPercent;
                let stickerRight = newStickerRightPercent;

                if (snapPosition.snap) {
                  const { top, bottom, left, right } = snapPosition.newPosition;

                  stickerTop = top;
                  stickerBottom = bottom;
                  stickerLeft = left;
                  stickerRight = right;
                }

                if (isExitingRef && !isExitingRef.current && canStick) {
                  if (stickerTop < stickerBottom) {
                    if (stickerLeft < stickerRight)
                      stickerPosition = { top: `${stickerTop}%`, left: `${stickerLeft}%` };
                    else stickerPosition = { top: `${stickerTop}%`, right: `${stickerRight}%` };
                  } else {
                    if (stickerLeft < stickerRight)
                      stickerPosition = { bottom: `${stickerBottom}%`, left: `${stickerLeft}%` };
                    else stickerPosition = { bottom: `${stickerBottom}%`, right: `${stickerRight}%` };
                  }

                  const newSticker = {
                    src,
                    rect: {
                      ...stickerPosition,
                      width: imgSize.width * scaleFactor,
                      height: imgSize.height * scaleFactor,
                    },
                  };

                  addImgSticker(newSticker);
                }
                setIsStickerExiting(false);
                setIsDragging(false);
              }}
              style={{
                top: snapPosition.snap ? `${stickerSnapTop}%` : stickerTopAdjustedSpeed,
                left: snapPosition.snap ? `${stickerSnapLeft}%` : stickerLeftAdjustedSpeed,
                width: imgSize.width,
                height: imgSize.height,
              }}
              src={src}
              alt=""
            />
          )}
          {canStick &&
            isDragging &&
            snapPosition.borders.map(({ dir, ...pos }, i) => (
              <motion.div
                key={`snap-border-${i}`}
                className="absolute opacity-75"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  ...pos,
                  backgroundImage: `linear-gradient(to ${dir}, var(--light), transparent)`,
                }}
              />
            ))}
        </AnimatePresence>,
        document.getElementById('sticker-imgs')!,
      )}
    </>
  );
}
