// The entrance, with the name and the Bismillah. There is no exhibit here.
export default {
  name: 'Start',
  ayah: {
    arabic: ['بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ'],
    english: 'In the name of Allah, the Most Gracious, the Most Merciful (1:1)',
    englishWidth: 5.5,
    englishSize: 0.28,
    readableFrom: 40, // metres: seen from further away than the others
  },
  camera: {
    wide: { z: 12.8, side: 0, lookAt: [0, 1.95] },
    upright: { z: 11.6, side: 0, lookAt: [0, 2.35] },
  },
};
