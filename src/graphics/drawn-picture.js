// Makes a picture for a 3D surface by drawing it with code: draw(pen, width, height).
import * as T from 'three';
import { phone } from './device.js';

export const drawnPicture = (width, height, draw, isColour = true) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  draw(canvas.getContext('2d', { willReadFrequently: phone }), width, height);
  const picture = new T.CanvasTexture(canvas);
  if (isColour) picture.colorSpace = T.SRGBColorSpace;
  picture.anisotropy = 16;
  return picture;
};

// A blank picture that is drawn on again and again, such as a chat screen.
export const liveCanvas = (width, height) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const picture = new T.CanvasTexture(canvas);
  picture.colorSpace = T.SRGBColorSpace;
  picture.anisotropy = 16;
  return { canvas, picture };
};
