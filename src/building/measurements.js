// The size of the hall, in metres. x goes to the right, y up, and the visitor walks towards smaller z.
// The length follows from the number of stops, so a new stop makes the hall longer by itself.
import { stops } from '../stops/index.js';

export const STOP_EVERY = 16;                                   // from one stop to the next
export const BAY = 8;                                           // from one arch to the next
export const WIDTH = 11;
export const HEIGHT = 9.2;
export const END = -STOP_EVERY * (stops.length - 1) - 3.2;      // the end window
export const LENGTH = 26 - END + 10.8;                          // a little beyond both ends
export const MIDDLE = 26 - LENGTH / 2;

// The large arches across the hall, and those along its sides: opening width, and the height where the curve begins.
export const CROSS_ARCH = { width: 7.2, spring: 2.7 };
export const SIDE_ARCH = { width: 4.8, spring: 2.8 };

export const archesAt = [];                                     // z of every arch across the hall
for (let z = -2; z > END; z -= BAY) archesAt.push(z);
export const baysAt = [14, 6, ...archesAt.map((z) => z - 4)].filter((z) => z > END); // the middle of every side section
export const lampsAt = archesAt.map((z) => z - 4).filter((z) => z > END + 5).reverse();

// The marble panel of an ayah, over every second arch.
export const PANEL = { width: 7, height: 1.9, y: 5.56 };
export const panelAt = (index) => -2 - STOP_EVERY * index;
// Where the stand of a stop is, and where the visitor stops to look at it.
export const standAt = (index) => -14 - STOP_EVERY * (index - 1);
export const viewFrom = (index) => -4.7 - STOP_EVERY * (index - 1);
