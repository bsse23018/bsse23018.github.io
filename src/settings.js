// Every number you may want to change without reading the rest of the code.

// Sharpness, in pixels drawn for each point of the screen.
export const SHARPNESS = {
  // A steady 28 frames a second is enough on a phone: a sharp hall matters more there than a faster one.
  phone: {
    levels: [1.1, 1.3, 1.5, 1.75], // never below the first
    lateAbove: 36,                 // a frame that takes longer than this many ms is late
    round: 28,                     // frames in one check
    tooMany: 9,                    // late frames in one check that lower the sharpness
    ignoreAbove: 1500,             // longer than this is a hiccup, not a slow walk
    memory: 'pace-phone',          // name under which the level is remembered
  },
  computer: {
    levels: [0.75, 0.87, 1, 1.25, 1.5],
    lateAbove: 23,
    round: 53,
    tooMany: 18,
    ignoreAbove: 200,
    memory: 'pace',
  },
};

export const WALK = {
  eyeHeight: 1.72,      // metres
  secondsLeast: 2.6,    // the shortest walk after pressing a button
  secondsPerStop: 2.2,  // added for each stop on the way
  secondsMost: 11,
  settleSeconds: 1.5,   // the shortest walk when a scroll ends between two stops
  settleAfter: 170,     // ms without scrolling before the hall carries on to a stop
};

export const VIEW = {
  exposure: 1.12,
  fogColour: 0x0b1f29,
  fogColourPhone: 0x06141b,
  fogFrom: 12,          // metres
  fogTo: 74,
  angleWide: 42,        // degrees
  angleUpright: 58,
};

export const AMOUNTS = {
  petals: 430,
  dust: 420,
  nameLayers: 16,       // layers that give the name its depth
  nameLayersPhone: 8,
};
