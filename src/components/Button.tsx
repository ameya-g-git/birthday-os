import { motion, type Variants } from 'motion/react';
import { useRef, useState, type ReactNode } from 'react';
import clsx from 'clsx';

interface ButtonProps {
  children: ReactNode;
  className?: string;
  toggled?: boolean;
  disabled?: boolean;
  onClick: (e: MouseEvent) => void;
  title?: string;
}

export default function Button({ className, onClick, toggled, disabled = false, children = null, title }: ButtonProps) {
  const [variantLabel, setVariantLabel] = useState<'initial' | 'hover' | 'active'>('initial');
  const [prevLabel, setPrevLabel] = useState<'initial' | 'hover' | 'active'>('initial');
  const buttonRef = useRef<HTMLButtonElement>(null);

  const buttonStyles = clsx({
    'relative bg-cyan-100/80 rounded-xl flex items-center justify-center hover:z-20': true,
    'cursor-pointer': !disabled,
    'cursor-wait ': disabled,
    'toggle-btn': toggled !== undefined,
    bubble: !toggled,
    'toggle-btn-active bg-medium *:brightness-150 *:saturate-50 *:drop-shadow-sm *:drop-shadow-white/25 inset-shadow-sm':
      toggled,
  });

  const buttonVariants: Variants = {
    initial: {
      scale: 1,
      filter: `brightness(1) saturate(1)`,
    },
    hover: {
      scale: 1.25,
      filter: `brightness(1.05) saturate(1.5)`,
    },
    active: {
      scale: 1.25,
      scaleY: 0.75,
      scaleX: 1.2,
      filter: `brightness(1.05) saturate(1.5)`,
    },
    // disabled: {
    //   filter: `brightness(0.8) saturate(0.5)`,
    // },
    // kinda janky with how much loading is actually going on, removing for now
  };

  return (
    <motion.button
      className={`${className} ${buttonStyles}`}
      title={title}
      key={title}
      disabled={disabled}
      variants={buttonVariants}
      onClick={(e) => {
        onClick(e as unknown as MouseEvent);
        if (buttonRef && buttonRef.current) buttonRef.current.blur();
      }}
      ref={buttonRef}
      onFocus={() => {
        setPrevLabel(variantLabel);
        setVariantLabel('active');
      }}
      onBlur={() => {
        const currPrev = prevLabel;
        setPrevLabel(variantLabel);
        setVariantLabel(currPrev);
      }}
      onMouseOver={() => {
        setPrevLabel(variantLabel);
        setVariantLabel('hover');
      }}
      onMouseLeave={() => {
        setPrevLabel(variantLabel);
        setVariantLabel('initial');
      }}
      initial
      animate={variantLabel}
      transition={{
        type: 'spring',
        stiffness: 1000, // make this value real high for funny
        damping: 20,
      }}
    >
      {children}
    </motion.button>
  );
}
