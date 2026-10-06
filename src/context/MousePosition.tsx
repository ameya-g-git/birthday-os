import { createContext } from 'react';
import type { position } from '../hooks/useMousePosition';

export const MousePosition = createContext<position>({ x: 0, y: 0 });
