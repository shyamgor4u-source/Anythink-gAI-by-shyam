import { useEffect } from 'react';
import { initScene } from './scene.js';

export default function Scene() {
  useEffect(() => initScene(), []);
  return null;
}
