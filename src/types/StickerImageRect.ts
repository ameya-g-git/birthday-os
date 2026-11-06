interface Top {
  top: string;
}
interface Bottom {
  bottom: string;
}
interface Left {
  left: string;
}
interface Right {
  right: string;
}
export type stickerPosition = (Top & Left) | (Top & Right) | (Bottom & Left) | (Bottom & Right);

export type Rect = {
  width: number;
  height: number;
} & stickerPosition;

export interface StickerImageRect {
  src: string;
  rect: Rect;
}

export interface AllPos {
  top: number;
  bottom: number;
  left: number;
  right: number;
}

export interface SnapPosition {
  snap: boolean;
  newPosition: AllPos;
  borders: {
    top: number;
    left: number;
    dir: 'top' | 'bottom' | 'left' | 'right';
    width: number;
    height: number;
    className?: string;
  }[];
}

export function isRect(val: unknown): val is Rect {
  return (
    val !== null &&
    typeof val === 'object' &&
    'width' in val &&
    typeof val.width === 'number' &&
    'height' in val &&
    typeof val.height === 'number' &&
    (('top' in val && 'left' in val && typeof val.top === 'string' && typeof val.left === 'string') ||
      ('top' in val && 'right' in val && typeof val.top === 'string' && typeof val.right === 'string') ||
      ('bottom' in val && 'left' in val && typeof val.bottom === 'string' && typeof val.left === 'string') ||
      ('bottom' in val && 'right' in val && typeof val.bottom === 'string' && typeof val.right === 'string'))
  );
}

export function isStickerImageRect(val: unknown): val is StickerImageRect {
  return val !== null && typeof val === 'object' && 'src' in val && 'rect' in val && isRect(val.rect);
}
