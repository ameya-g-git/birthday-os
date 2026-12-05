import { useEffect, useMemo, useRef, useState, type CSSProperties, type RefObject } from 'react';

import DesktopIcon from './DesktopIcon';
import Button from './Button';
import StickerImage from './StickerImage';
import type { StickerImageRect, SnapPosition, Rect } from '../types/StickerImageRect';

import arrow from '/assets/img/gallery/arrow.svg';
import sticker from '/assets/img/gallery/sticker.svg';
import gallery from '/assets/img/gallery/gallery.png';
import photos from '../gallery-jsons/photos_public.json';

interface SortCriteria {
  on: 'date' | 'name';
  reverse: boolean;
}

interface props {
  stickerCont: RefObject<HTMLDivElement | null>;
  addImgSticker: (imgSticker: StickerImageRect) => void;
  checkStickerSnap: (si: Rect) => SnapPosition;
  className?: string;
  moveToTop?: () => void;
}

export default function Gallery({ stickerCont, addImgSticker, checkStickerSnap, className, moveToTop }: props) {
  const imagePaths = photos.map((p) => p.name);
  const imageCaptions = photos.map((p) => p.caption);

  const miniImages = useMemo(() => {
    let imgs = Object.keys(import.meta.glob('/public/assets/gallery/mini/*.webp'));
    // TODO
    if (imgs.length === 0) imgs = Object.keys(import.meta.glob('/public/assets/gallery/IDK/*.webp'));
    return imgs;
  }, []);

  const FOOTER_HEIGHT = 80;

  const [currIndex, setCurrIndex] = useState(0);
  const [imgDirection, setImgDirection] = useState<'left' | 'right' | 'drag'>('right');
  const [sortCriteria, setSortCriteria] = useState<SortCriteria>({ on: 'date', reverse: false });

  const imgScrollBox = useRef<HTMLDivElement>(null);

  /* 
    to get this drag thing working:
      - onMouseDown, state indicates dragging has begun, hide the main img, create a new one in the exact same position
        - i can figure out where the user has clicked on the image + where the img is on the screen (getBoundingClientRect)? then use that to position the image on the mouse
        - keep track of the image's position though and run intersect / snap handlers on that (again, bounding client rect solves this for me : ))
      - similar logic as DesktopItem's to move images around
      - run intersect + snap checks every movement, debounced for performance
        - thinking to just create border elements on demand / hide them for snap visibility?
        - having them visible for only the area between the elements ? hmm
  */

  useEffect(() => {
    // TODO: only scroll if image is not visible maybe ? IDK
    if (imgScrollBox && imgScrollBox.current)
      imgScrollBox.current.scrollTo({
        left: document.getElementById(`img-btn-${currIndex}`)!.offsetLeft - 65,
        behavior: 'smooth',
      });
  }, [currIndex]);

  function splitFileNameFromPath(filePath: string) {
    const filePathList = filePath.split('/');
    const [fileDate, fileName] = filePathList[filePathList.length - 1].split('_');

    return {
      imgDate: new Date(
        Number(fileDate.slice(0, 4)), // year
        Number(fileDate.slice(4, 6)) - 1, // month
        Number(fileDate.slice(6, 8)), // day
        Number(fileDate.slice(9, 11)), // hour
        Number(fileDate.slice(11, 13)), // minute
      ),
      imgName: fileName,
    };
  }

  function getSortedImagePaths(criteria: SortCriteria) {
    return imagePaths.sort((a, b) => {
      const { imgDate: aDate, imgName: aName } = splitFileNameFromPath(a);
      const { imgDate: bDate, imgName: bName } = splitFileNameFromPath(b);

      let result;

      switch (criteria.on) {
        case 'name':
          result = aName < bName ? -1 : 1;
          break;
        case 'date':
          result = aDate.getTime() - bDate.getTime();
          break;
      }

      if (criteria.reverse) result *= -1;

      return result;
    });
  }

  function updateIndexFromSort(newCriteria: SortCriteria) {
    const currElem = getSortedImagePaths(sortCriteria)[currIndex];

    setSortCriteria(newCriteria);
    setCurrIndex(getSortedImagePaths(newCriteria).findIndex((elem) => elem == currElem));
  }

  const imgSrc =
    currIndex < imagePaths.length ? getSortedImagePaths(sortCriteria)[currIndex] : '20261027-2139_stickers!!';

  const { imgDate, imgName } = splitFileNameFromPath(imgSrc);
  const stickerContSize =
    stickerCont && stickerCont.current
      ? {
          width: stickerCont.current.getBoundingClientRect().width,
          height: stickerCont.current.getBoundingClientRect().height,
        }
      : { width: window.innerWidth, height: window.innerHeight - FOOTER_HEIGHT };
  // subtracting the current height of footer on my end, jank but it is what it is

  function nameToPath(name: string) {
    return `/public/assets/gallery/hidden/${name}`;
  }

  return (
    <DesktopIcon
      windowTopPercent={30}
      windowLeftPercent={37}
      windowWidth="45rem"
      windowHeight="35rem"
      icon={gallery}
      name="photos"
      className={className}
      moveToTop={moveToTop}
    >
      <div className="flex flex-row w-full h-full isolate">
        <div id="imgs" className="flex flex-col w-full h-full min-w-0 gap-4">
          <div
            className="relative flex flex-row items-center w-full min-h-0 p-12 pb-0 grow overflow-x-clip"
            id="img-preview"
          >
            <button
              title={imgName}
              onClick={() => {
                const newCriteria: SortCriteria = {
                  on: 'name',
                  reverse: sortCriteria.on === 'date' ? false : !sortCriteria.reverse,
                };
                updateIndexFromSort(newCriteria);
              }}
              className="absolute inline-block p-2 pl-4 pr-6 overflow-hidden italic transition-colors duration-150 border rounded-br-full hover:bg-dark/10 min-w-48 text-start text-dark/50 border-dark/50 -top-1 -left-1"
            >
              {imgName}
              <span className="ml-2 not-italic">
                {sortCriteria.on === 'name' && (sortCriteria.reverse ? '▲' : '▼')}
              </span>
            </button>
            <button
              title={imgDate.toString()}
              onClick={() => {
                const newCriteria: SortCriteria = {
                  on: 'date',
                  reverse: sortCriteria.on === 'name' ? false : !sortCriteria.reverse,
                };
                updateIndexFromSort(newCriteria);
              }}
              className="absolute inline-block p-2 pl-6 pr-4 overflow-hidden italic transition-colors duration-150 border rounded-bl-full hover:bg-dark/10 min-w-48 text-start text-dark/50 border-dark/50 -top-1 -right-1"
            >
              <span className="mr-2 not-italic">
                {sortCriteria.on === 'date' && (sortCriteria.reverse ? '▲' : '▼')}
              </span>
              {imgDate.toLocaleDateString('en-UK')}
              <span className="mx-2">|</span>
              {imgDate.toLocaleTimeString([], { hour: 'numeric', minute: 'numeric' }).toUpperCase()}
            </button>
            <Button
              onClick={() => {
                setImgDirection('left');
                // below, this would typically jump to imagePaths.length - 1.
                // however, since the sticker pack exists, we shift this forward by 1
                setCurrIndex((prev) => (prev > 0 ? prev - 1 : imagePaths.length));
              }}
              className="w-16 h-16 shrink-0"
            >
              <img src={arrow} alt="previous image" className="w-3/5 -scale-x-100" />
            </Button>
            <article className="flex flex-col items-center justify-center h-full gap-2 grow">
              {currIndex < imagePaths.length ? (
                <StickerImage
                  scaleFactor={1.35}
                  src={nameToPath(imgSrc)}
                  name={imgName}
                  imgDirection={imgDirection}
                  setImgDirection={setImgDirection}
                  stickerContSize={stickerContSize}
                  addImgSticker={addImgSticker}
                  checkSnapping={checkStickerSnap}
                />
              ) : (
                <div className="flex flex-row flex-wrap justify-between px-10">
                  {miniImages.map((src) => (
                    <StickerImage
                      className="w-auto! h-16! border-none! shadow-none!"
                      scaleFactor={3}
                      src={src}
                      name={splitFileNameFromPath(src).imgName}
                      imgDirection={imgDirection}
                      setImgDirection={setImgDirection}
                      addImgSticker={addImgSticker}
                      stickerContSize={stickerContSize}
                      checkSnapping={checkStickerSnap}
                    />
                  ))}
                </div>
              )}
              <caption className="italic text-dark/60">{imageCaptions[currIndex]}</caption>
            </article>
            <Button
              onClick={() => {
                setImgDirection('right');
                // ditto (for the sticker pack) but in the other direction
                setCurrIndex((prev) => (prev < imagePaths.length ? prev + 1 : 0));
              }}
              className="w-16 h-16 shrink-0"
            >
              <img src={arrow} alt="next image" className="w-3/5" />
            </Button>
          </div>
          <hr className=" mask-x-from-80% mask-x-to-95% border-[1.5px] border-dark/25 -mb-4" />
          <div
            ref={imgScrollBox}
            id="img-scroll"
            className="relative flex flex-row items-center justify-start gap-4 pb-2 p-6 px-8 overflow-x-scroll shrink-0 h-40 mask-x-from-92% mask-x-to-100%"
          >
            {getSortedImagePaths(sortCriteria).map((src, i) => (
              <button
                id={`img-btn-${i}`}
                style={
                  {
                    '--img-rotate': `${((23 * (i + 1)) % 14) - 7}deg`,
                  } as CSSProperties
                }
                onClick={(e) => {
                  e.currentTarget.blur();
                  if (i < currIndex) setImgDirection('left');
                  else setImgDirection('right');
                  setCurrIndex(i);
                }}
                className="w-auto h-full px-2 py-3 transition-colors cursor-pointer shrink-0 from:transparent hover:from-cyan-50 to-transparent bg-radial rounded-2xl img-thumbnail"
              >
                <div
                  style={{ '--img-src': `url("${nameToPath(src)}")` } as CSSProperties}
                  className="flex items-center justify-center w-full h-full"
                >
                  <img
                    src={nameToPath(src)}
                    className="object-contain max-h-full max-w-full w-auto h-auto hover shadow-[0px_3px_4px_var(--dark)]/50"
                  />
                </div>
              </button>
            ))}
            <div id={`img-btn-${imagePaths.length}`} className="h-full p-2 aspect-square shrink-0">
              <Button
                onClick={() => {
                  setImgDirection('right');
                  setCurrIndex(imagePaths.length);
                }}
                className="flex items-center justify-center w-full h-full p-2"
                title="stickers!!! yay!!"
              >
                <img src={sticker} className="object-contain w-auto h-auto max-w-full max-h-full" alt="" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </DesktopIcon>
  );
}
