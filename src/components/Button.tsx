import clsx from 'clsx';
import { motion } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';

interface ButtonProps {
  children: ReactNode;
  className?: string;
  toggled?: boolean;
  onClick: (e: MouseEvent) => void;
  title?: string;
}

export default function Button({ className, onClick, toggled, children = null, title }: ButtonProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const buttonStyles = clsx({
    'relative bg-cyan-100/80 rounded-2xl cursor-pointer flex items-center justify-center': true,
    'toggle-btn': toggled !== undefined,
    bubble: !toggled,
    'toggle-btn-active bg-medium *:brightness-150 *:saturate-50 *:drop-shadow-sm *:drop-shadow-white/25 inset-shadow-sm':
      toggled,
  });

  return (
    <motion.button
      className={`${buttonStyles} ${className}`}
      title={title}
      onClick={(e) => {
        onClick(e as unknown as MouseEvent);
        if (buttonRef && buttonRef.current) buttonRef.current.blur();
      }}
      ref={buttonRef}
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      onMouseOver={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      initial={{
        scale: 1,
        filter: 'brightness(1) saturate(1)',
      }}
      animate={
        isHovered || isFocused
          ? {
              scale: isHovered ? 1.25 : 1,
              scaleY: isFocused ? 0.75 : 1,
              scaleX: isFocused ? 1.1 : 1,
              filter: 'brightness(1.05) saturate(1.5)',
            }
          : 'initial'
      }
      transition={{
        type: 'spring',
        stiffness: 1000, // TODO; make this value real high for funny
        damping: 20,
      }}
    >
      {children}
    </motion.button>
  );
}
