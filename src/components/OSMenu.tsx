import { memo, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

import bdayOS from '/assets/img/bg/bdayos.png';
import vfx from '/assets/img/bg/vfx.png';
import user from '/assets/img/bg/cc_icon.png';
import del from '/assets/img/gallery/delete.png';

import Button from './Button';

interface props {
  toggleSignIn: () => void;
  toggleVFX: () => void;
  toggleDelete: () => void;
  currUser: 'cc' | 'jerry';
  isVFXSimple: boolean;
  deleteImages: boolean;
}

const OSMenu = memo(({ toggleSignIn, toggleVFX, currUser, isVFXSimple, deleteImages, toggleDelete }: props) => {
  const [hoverIndex, setHoverIndex] = useState(-1);
  const [hoverEnded, setHoverEnded] = useState(true);
  const [showOSMenu, setShowOSMenu] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (hoverEnded) setHoverIndex(-1);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [hoverEnded]);

  const buttonLabelElement = (title: string, state: boolean | undefined = undefined) => (
    <motion.div
      layoutId="buttonTitle"
      initial={{ opacity: 0, translateY: hoverEnded ? 0 : '1rem' }}
      animate={{ opacity: 1, translateY: 0 }}
      exit={{ opacity: 0, translateY: '1rem' }}
      transition={{ type: 'spring', duration: 0.5 }}
      className="absolute flex flex-col items-center p-2 text-lg leading-tight text-center -translate-x-1/2 bg-cyan-100/80 bubble bottom-30 text-nowrap left-1/2 font-clock text-medium rounded-2xl"
    >
      <span>{title}</span>
      {state !== undefined && <span className="text-md font-pixel text-dark/50">({state ? 'on' : 'off'})</span>}
    </motion.div>
  );

  return (
    <>
      <div className="flex flex-row">
        <button
          onClick={() => setShowOSMenu((prev) => !prev)}
          className="flex items-center justify-center h-full p-2 mr-12 rounded-full aspect-square overflow-clip desktop-item"
        >
          <img src={bdayOS} className={`${currUser === 'jerry' && 'hue-rotate-220 saturate-200'}`} alt="OS Icon for " />
        </button>
        <div className=" border-r-3 h-full mr-4 border-light/25 mask-y-from-60% mask-y-to-100%" />
      </div>
      <AnimatePresence>
        {showOSMenu && (
          <motion.div
            initial={{ opacity: 0, bottom: 0 }}
            animate={{ opacity: 1, bottom: '6rem' }}
            exit={{ opacity: 0, bottom: 0 }}
            className={`absolute flex flex-col w-108 rounded-4xl border-inherit bubble backdrop-blur-xl ${currUser === 'cc' ? 'bg-cyan-100/50' : 'bg-amber-200 hue-rotate-270 *:-hue-rotate-270 [&_img]:hue-rotate-225 [&_img]:saturate-200'}`}
          >
            <div
              className={`flex flex-row items-center w-full gap-4 px-4 py-2 h-18 rounded-t-4xl ${currUser === 'cc' ? 'bg-medium' : 'bg-amber-900'}`}
            >
              <img src={bdayOS} className="h-full" alt="" />
              <h2
                className={`w-full text-3xl font-bold font-clock ${currUser === 'cc' ? 'text-light/90' : 'text-orange-200'}`}
              >
                bdayOS
              </h2>
            </div>
            <div className="flex flex-row h-full gap-4 p-8">
              <motion.div
                layout
                onMouseOver={() => {
                  setTimeout(() => setHoverEnded(false), 10);
                  setHoverIndex(0);
                }}
                onMouseLeave={() => setHoverEnded(true)}
                className="relative h-full aspect-square"
                title="change user"
              >
                <AnimatePresence>{hoverIndex === 0 && buttonLabelElement('change user')}</AnimatePresence>
                <Button
                  onClick={toggleSignIn}
                  className={`rounded-full! ${currUser === 'jerry' && 'hue-rotate-220! *:hue-rotate-0! saturate-200'}`}
                >
                  <img src={user} className="scale-90" alt="" />
                </Button>
              </motion.div>
              <div className="vrule" />
              <motion.div
                layout
                onMouseOver={() => {
                  setTimeout(() => setHoverEnded(false), 10);
                  setHoverIndex(1);
                }}
                onMouseLeave={() => setHoverEnded(true)}
                className="relative h-full aspect-square"
                title="change user"
              >
                <AnimatePresence>{hoverIndex === 1 && buttonLabelElement('simple VFX', isVFXSimple)}</AnimatePresence>
                <Button
                  toggled={isVFXSimple}
                  onClick={toggleVFX}
                  className={`rounded-full! ${currUser === 'jerry' && 'hue-rotate-220! *:hue-rotate-0! saturate-200'}`}
                >
                  <img src={vfx} className="scale-90" alt="" />
                </Button>
              </motion.div>
              <div className="vrule" />
              <motion.div
                layout
                onMouseOver={() => {
                  setTimeout(() => setHoverEnded(false), 10);
                  setHoverIndex(2);
                }}
                onMouseLeave={() => setHoverEnded(true)}
                className="relative h-full aspect-square"
                title="delete images"
              >
                <AnimatePresence>
                  {hoverIndex === 2 && buttonLabelElement('delete stickers', deleteImages)}
                </AnimatePresence>

                <Button
                  onClick={toggleDelete}
                  toggled={deleteImages}
                  className={`rounded-full! ${currUser === 'jerry' && 'hue-rotate-220! *:-hue-rotate-220! saturate-200'}`}
                >
                  <div className="w-25 aspect-square">
                    <AnimatePresence>
                      {!deleteImages && (
                        <motion.div
                          key="delIcon"
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          exit={{ scale: 0, opacity: 0 }}
                          className="scale-90"
                        >
                          <img src={del} alt="" />
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </Button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
});

export default OSMenu;
