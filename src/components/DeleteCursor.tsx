import lid from '/assets/img/gallery/delete_lid.svg';
import can from '/assets/img/gallery/delete_can.svg';
import { motion, type Variants } from 'motion/react';
import { useContext } from 'react';
import { MousePosition } from '../context/MousePosition';

interface props {
  hover: boolean;
}

export default function DeleteCursor({ hover }: props) {
  const { x: mouseX, y: mouseY } = useContext(MousePosition);

  const lidVariants: Variants = {
    start: {
      rotate: 0,
      translateX: 0,
      translateY: 0,
      transition: { type: 'spring', damping: 10, stiffness: 400 },
    },
    hover: {
      rotate: '-20deg',
      translateX: '-0.25rem',
      translateY: '-0.5rem',
      transition: { type: 'spring', damping: 10, stiffness: 400 },
    },
  };

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      className="absolute flex flex-col items-center gap-1 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-99 drop-shadow-xl drop-shadow-dark/50"
      style={{ top: 0, left: 0, translateX: mouseX, translateY: mouseY }}
    >
      <motion.img
        variants={lidVariants}
        initial="start"
        animate={hover ? 'hover' : 'start'}
        className="w-16"
        src={lid}
      />
      <motion.img className="w-16" src={can} />
    </motion.div>
  );
}
