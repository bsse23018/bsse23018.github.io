// EduStream: uploads wait in a glass queue, three workers clear it, and the real app stands above.
import * as T from 'three';
import app from '../img/edustream-app.webp';
import { roundedBox, litPicture } from '../exhibits/parts.js';
import { drawnPicture, liveCanvas } from '../graphics/drawn-picture.js';
import { pause } from '../graphics/device.js';

const MOST_VIDEOS = 150;   // blocks that can be drawn at once
const CLASS_UPLOADS = 60;  // videos that land together while the visitor watches
const WAITING = 0, IN_WORK = 1, DONE = 2;

export default {
  name: 'EduStream',
  ayah: { arabic: ['ٱلَّذِى عَلَّمَ بِٱلْقَلَمِ'], english: 'He who taught by the pen (96:4)' },
  camera: {
    wide: { side: -0.3, lookAt: [0.5, 2.2] },
    upright: { side: 1.2, lookAt: [1.2, 2.55] },
  },
  stand: { x: 1.75, width: 3.7, depth: 1.7, turn: -0.3, pictureDepth: -0.3 },
  ready: 'after opening',
  photos: { app: { full: app } },
  async build({ stand, photos, add, materials, reflectLive }) {
    const { dark, brass, gilt } = materials;

    // The glass box on its four legs.
    const glass = new T.MeshPhysicalMaterial({ color: 0x9fd0d8, transparent: true, opacity: 0.13, roughness: 0.08, depthWrite: false, side: T.DoubleSide });
    add(new T.BoxGeometry(2.1, 1.15, 0.86), glass, -0.62, 1.32, 0, stand);
    const edges = new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(2.1, 1.15, 0.86)), new T.LineBasicMaterial({ color: 0xcfeef0, transparent: true, opacity: 0.75 }));
    edges.position.set(-0.62, 1.32, 0);
    stand.add(edges);
    for (const x of [-1.5, 0.26]) for (const z of [-0.3, 0.3]) add(new T.CylinderGeometry(0.025, 0.025, 0.3, 16), brass, x, 0.6, z, stand);

    // Three workers, each with a light that shines while it works.
    const lights = [];
    for (let i = 0; i < 3; i++) {
      add(roundedBox(0.72, 0.46, 0.86, 0.05), dark, 1.25, 0.74 + i * 0.56, 0, stand);
      const light = new T.MeshBasicMaterial({ color: 0x2f6f6f });
      add(new T.PlaneGeometry(0.42, 0.035), light, 1.25, 0.8 + i * 0.56, 0.432, stand);
      lights.push(light);
    }
    await pause();

    // The videos: one block with a play sign, drawn many times.
    const playSign = drawnPicture(128, 128, (g, w) => {
      g.fillStyle = '#fff';
      g.fillRect(0, 0, w, w);
      g.fillStyle = '#4a1d08';
      g.beginPath();
      g.moveTo(46, 34);
      g.lineTo(96, 64);
      g.lineTo(46, 94);
      g.fill();
    });
    const blocks = new T.InstancedMesh(roundedBox(0.15, 0.15, 0.15, 0.025), new T.MeshBasicMaterial({ map: playSign }), MOST_VIDEOS);
    blocks.frustumCulled = false;
    stand.add(blocks);
    blocks.setColorAt(0, new T.Color());
    reflectLive(blocks);

    const waitingColour = new T.Color(0xffa445).multiplyScalar(1.02);
    const doneColour = new T.Color(0x57e0c4).multiplyScalar(1.25);
    const place = new T.Object3D();
    let videos = [], work = [0, 0, 0], arriving = 0, sinceDrip = 0, rest = 0, shown = -1;
    // The place of the i-th video in the queue: columns of five rows, three deep.
    const slot = (i) => {
      const column = Math.floor(i / 15), r = i % 15;
      return [0.3 - column * 0.2, 0.86 + Math.floor(r / 3) * 0.2, (r % 3 - 1) * 0.24];
    };
    for (let i = 0; i < 14; i++) {
      const [x, y, z] = slot(i);
      videos.push({ x, y, z, state: WAITING });
    }
    await pause();

    // Signs on the front of the stand.
    const sign = (x, width) => {
      const { canvas, picture } = liveCanvas(width * 600, 144);
      add(new T.PlaneGeometry(width, 0.24), new T.MeshBasicMaterial({ map: picture, transparent: true }), x, 0.21, 0.853, stand);
      return (text) => {
        const g = canvas.getContext('2d');
        g.clearRect(0, 0, canvas.width, 144);
        g.font = '600 92px Geologica,sans-serif';
        g.textAlign = 'center';
        g.fillStyle = '#5a2316';
        g.fillText(text, canvas.width / 2, 104);
        picture.needsUpdate = true;
      };
    };
    const queueSign = sign(-0.62, 2);
    sign(1.25, 0.95)('EC2');
    await pause();

    // The real app, above its queue.
    const width = 1.9, height = width * 726 / 1109, y = 2.12 + height / 2;
    const screen = new T.Group();
    screen.position.set(-0.1, 0, -0.62);
    stand.add(screen);
    add(roundedBox(width + 0.12, height + 0.12, 0.07, 0.03), dark, 0, y, 0, screen);
    add(new T.PlaneGeometry(width, height), litPicture(photos.app), 0, y, 0.037, screen);
    for (const x of [-0.7, 0.7]) add(new T.CylinderGeometry(0.028, 0.028, 1.7, 12), gilt, x, 1.3, -0.02, screen);

    const countWaiting = () => videos.reduce((n, v) => n + (v.state === WAITING), 0);

    // While the visitor is here, a class uploads together: 60 videos land at once, wait in the queue,
    // and the three workers clear them. After a short rest the next class arrives.
    function receive(seconds, isHere) {
      sinceDrip += seconds;
      const left = countWaiting() + arriving;
      if (sinceDrip > 0.16 && left < 14) { sinceDrip = 0; arriving++; }
      if (!isHere) rest = 1.2;
      else if (left <= 15 && (rest -= seconds) <= 0) { rest = 3.5; arriving += CLASS_UPLOADS; }
      const waiting = countWaiting();
      if (waiting !== shown) { shown = waiting; queueSign('Queue: ' + waiting + ' waiting'); }
      if (arriving > 0 && videos.length < MOST_VIDEOS - 2) {
        const n = Math.min(arriving, Math.ceil(seconds * 45));
        arriving -= n;
        for (let i = 0; i < n; i++) videos.push({ x: -1.7 - Math.random() * 1.4, y: 2.2 + Math.random() * 1.6, z: (Math.random() - 0.5) * 0.8, state: WAITING });
      }
    }

    function move(seconds) {
      let inQueue = 0;
      work = work.map((w) => w - seconds);
      const k = 1 - Math.exp(-seconds * 6);
      for (const v of videos) {
        if (v.state === WAITING) {
          const free = work.findIndex((w) => w <= 0);
          if (inQueue === 0 && free >= 0 && v.x > 0.05) {
            v.state = IN_WORK;
            v.worker = free;
            v.left = 0.4;
            work[free] = 0.42;
          } else {
            const [x, y, z] = slot(inQueue++);
            v.x += (x - v.x) * k;
            v.y += (y - v.y) * k;
            v.z += (z - v.z) * k;
          }
        } else if (v.state === IN_WORK) {
          v.left -= seconds;
          v.x += (1.25 - v.x) * k * 1.6;
          v.y += (0.74 + v.worker * 0.56 - v.y) * k * 2;
          v.z += (0 - v.z) * k;
          if (v.left <= 0) { v.state = DONE; v.age = 0; v.x = 1.66; }
        } else {
          v.age += seconds;
          v.x += seconds * 0.9;
          v.y += seconds * (0.25 + v.age * 0.9);
        }
      }
      videos = videos.filter((v) => v.state !== DONE || v.age < 0.75);
    }

    function draw() {
      lights.forEach((light, i) => light.color.set(work[i] > 0 ? 0x8fffe6 : 0x2f6f6f));
      blocks.count = Math.min(MOST_VIDEOS, videos.length);
      for (let i = 0; i < blocks.count; i++) {
        const v = videos[i];
        place.position.set(v.x, v.y, v.z);
        place.scale.setScalar(v.state === DONE ? Math.max(0.01, 1 - v.age / 0.75) : 1);
        place.updateMatrix();
        blocks.setMatrixAt(i, place.matrix);
        blocks.setColorAt(i, v.state === DONE ? doneColour : waitingColour);
      }
      blocks.instanceMatrix.needsUpdate = true;
      blocks.instanceColor.needsUpdate = true;
    }

    return {
      isBusy: ({ isHere }) => isHere,
      animate({ seconds, metres, isHere }) {
        if (Math.abs(metres - 7) >= 16) return; // too far away to see
        receive(seconds, isHere);
        move(seconds);
        draw();
      },
    };
  },
};
