import { motion, type Variants } from 'motion/react';
import type { StickerImageRect } from '../types/StickerImageRect';

interface props {
  sImg: StickerImageRect;
  deletable: boolean;
  hover: boolean;
}

// function ran by an element that adjusts state indicating if it is being hovered
// whileHover? no that doesn't make sense since the function isn't Run while hovering
// onHover? not descriptive enough
// changeHover?

export default function DesktopSticker({ sImg, deletable, hover }: props) {
  const imageVariants: Variants = {
    start: {
      opacity: 1,
      scale: 1,
    },
    hover: {
      opacity: 0.7,
      filter: 'opacity(0.8) brightness(0.9)',
    },
    end: {
      opacity: 0,
      scale: 0.4,
    },
  };

  return (
    <motion.img
      key="test"
      variants={imageVariants}
      initial="start"
      animate={hover && deletable ? 'hover' : 'start'}
      exit="end"
      src={sImg.src}
      alt=""
      className="absolute w-full h-full"
      style={{ ...sImg.rect }}
    />
  );
}
