// The end window: the round gold ayah and the contact details. There is no exhibit here.
export default {
  name: 'Contact',
  // This ayah stands in the window at the end instead of on a marble panel.
  ayah: { arabic: ['وَقُل رَّبِّ','زِدْنِى عِلْمًا'], english: 'And say, “My Lord, increase me in knowledge.” (20:114)' },
  camera: {
    wide: { fromEnd: 12.7, side: 0.3, lookAt: [-2.5, 2.9] },
    upright: { fromEnd: 16.2, side: 0, lookAt: [0, 2.6] },
  },
};
