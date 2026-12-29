// Tayyab Chat: one message appears on three devices at once. The button "msg" in index.html sends the next one.
import * as T from 'three';
import { roundedBox, phoneBody, roundedPlate } from '../exhibits/parts.js';
import { liveCanvas } from '../graphics/drawn-picture.js';

const MESSAGES = ['Class starts at 9', 'On my way', 'Salaam everyone', 'Deployed. Check it now', 'Chai after the lab?'];
const DEVICES = [
  { name: 'Web', width: 2.1, height: 1.3, x: -0.62, y: 1.26, z: -0.1, turn: 0.1 },
  { name: 'iPhone', width: 0.62, height: 1.27, x: 0.82, y: 1.067, z: 0.08, turn: 0.02 },
  { name: 'Android', width: 0.62, height: 1.29, x: 1.42, y: 1.074, z: 0.08, turn: -0.12 },
];

export default {
  name: 'Tayyab Chat',
  ayah: { arabic: ['وَقُولُوا۟ لِلنَّاسِ حُسْنًا'], english: 'Speak good words to all people (2:83)' },
  camera: {
    wide: { side: 0.3, lookAt: [-0.5, 2.2] },
    upright: { side: -1.2, lookAt: [-1, 2.55] },
  },
  stand: {
    x: -1.75, width: 3.7, depth: 1.7, turn: 0.3, pictureDepth: -0.18,
    wide: { x: -2, scale: 1.12 },
    upright: { x: -1.42, scale: 0.88 },
  },
  ready: 'after opening',
  build({ stand, add, materials, reflectLive }) {
    const { gilt, dark, glass, marble } = materials;
    const log = [2, 1, 4, 0]; // the messages on the screens, as places in MESSAGES
    let pulse = 0;            // 1 when a message has just been sent, then fading to 0

    const screens = DEVICES.map((device, i) => {
      const { name, width: w, height: h } = device;
      const group = new T.Group();
      group.position.set(device.x, device.y, device.z);
      group.rotation.order = 'YXZ';
      group.rotation.y = device.turn;
      stand.add(group);
      const isPhone = i > 0;
      if (isPhone) group.scale.setScalar(0.68);
      const density = isPhone ? 620 : 400, border = isPhone ? 0.045 : 0.07;
      const { canvas, picture } = liveCanvas(Math.round((w - border) * density), Math.round((h - border) * density));
      const shown = new T.MeshBasicMaterial({ map: picture });
      const screen = { canvas, picture, name, isPhone };
      if (isPhone) buildPhone(group, device, i === 1, shown, border);
      else {
        add(roundedBox(w, h, 0.07, 0.035), dark, 0, 0, 0, group);
        reflectLive(add(new T.PlaneGeometry(w - border, h - border), shown, 0, 0, 0.037, group), true);
        add(new T.CylinderGeometry(0.045, 0.06, 0.2, 16), dark, 0, -h / 2 - 0.06, -0.02, group);
        add(roundedBox(0.6, 0.03, 0.3, 0.014), dark, 0, -h / 2 - 0.125, 0, group);
      }
      return screen;
    });

    // Phones are modelled properly: metal band, black glass, rounded screen, camera cut-out, side buttons.
    function buildPhone(group, { width: w, height: h, x }, isIPhone, shown, border) {
      const corner = isIPhone ? 0.105 : 0.06;
      const band = new T.MeshStandardMaterial(isIPhone
        ? { color: 0xb9ab98, metalness: 0.5, roughness: 0.35, emissive: 0x2a241c }
        : { color: 0x5f7d72, metalness: 0.5, roughness: 0.35, emissive: 0x12201b });
      group.rotation.x = -0.17;
      add(phoneBody(w - 0.02, h - 0.02, corner - 0.01), band, 0, 0, -0.03, group);
      add(roundedPlate(w - 0.016, h - 0.016, corner - 0.008), glass, 0, 0, 0.0235, group);
      reflectLive(add(roundedPlate(w - border, h - border, corner - 0.022), shown, 0, 0, 0.0245, group), true);
      if (isIPhone) add(roundedPlate(0.17, 0.046, 0.023), glass, 0, h / 2 - 0.075, 0.0255, group);
      else add(new T.CircleGeometry(0.019, 20), glass, 0, h / 2 - 0.066, 0.0255, group);
      const buttons = isIPhone ? [[1, 0.2, 0.17], [-1, 0.3, 0.09], [-1, 0.17, 0.09]] : [[1, 0.1, 0.1], [1, 0.28, 0.19]];
      for (const [side, y, length] of buttons) add(roundedBox(0.014, length, 0.022, 0.006), band, side * (w / 2 + 0.004), y, -0.01, group);

      // Holder: a brass ledge and back plate on a stem, standing on a round marble foot.
      const ledge = -h / 2 - 0.018;
      add(roundedBox(0.34, 0.024, 0.12, 0.011), gilt, 0, ledge, 0, group);
      for (const side of [-0.12, 0.12]) add(roundedBox(0.05, 0.06, 0.02, 0.009), gilt, side, ledge + 0.02, 0.052, group);
      add(roundedBox(0.2, 0.62, 0.022, 0.01), gilt, 0, -h / 2 + 0.29, -0.056, group);
      const foot = new T.Group();
      foot.position.set(x, 0.465, 0.08);
      foot.rotation.y = group.rotation.y;
      foot.scale.set(0.78, 1, 0.78);
      stand.add(foot);
      add(new T.CylinderGeometry(0.27, 0.29, 0.045, 40), marble, 0, 0.0225, 0, foot);
      add(new T.TorusGeometry(0.275, 0.011, 8, 48), gilt, 0, 0.045, 0, foot).rotation.x = Math.PI / 2;
      add(new T.CylinderGeometry(0.026, 0.034, 0.15, 16), gilt, 0, 0.11, 0.06, foot);
      add(new T.CylinderGeometry(0.05, 0.07, 0.025, 20), gilt, 0, 0.055, 0.06, foot);
    }

    const paint = () => screens.forEach((screen) => paintScreen(screen, log));
    paint();

    // A ring of light runs over the stand when a message is sent.
    const ringLight = new T.MeshBasicMaterial({ color: new T.Color(0xffb560).multiplyScalar(1.8), transparent: true, opacity: 0, depthWrite: false });
    const ring = add(new T.RingGeometry(0.97, 1, 64), ringLight, 0, 0.49, 0.2, stand);
    ring.rotation.x = -Math.PI / 2;

    document.getElementById('msg').onclick = () => {
      log.push((log.at(-1) + 1) % MESSAGES.length);
      if (log.length > 5) log.shift();
      pulse = 1;
      paint();
    };
    return {
      isBusy: () => pulse > 0,
      animate({ seconds }) {
        pulse = Math.max(0, pulse - seconds * 0.9);
        ring.scale.setScalar(0.2 + (1 - pulse) * 1.9);
        ringLight.opacity = pulse;
      },
    };
  },
};

// Draws one device's screen. Large letters: these screens are small in the hall, above all on a phone.
function paintScreen({ canvas, picture, name, isPhone }, log) {
  const g = canvas.getContext('2d'), W = canvas.width, H = canvas.height;
  const zoom = isPhone ? 1.75 : 1.65, side = isPhone ? 0 : 214, top = isPhone ? 168 : 70;
  const circle = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const pill = (x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
  g.fillStyle = '#0f3440';
  g.fillRect(0, 0, W, H);

  // The bar at the top: time and battery on phones, the first letter and the name.
  g.fillStyle = '#14485a';
  g.fillRect(0, 0, W, top);
  if (isPhone) {
    g.fillStyle = '#f7efe3';
    g.font = '600 21px Geologica';
    g.textAlign = 'left';
    g.fillText('9:41', 34, 54);
    g.fillRect(W - 62, 40, 28, 14);
  }
  const middle = isPhone ? 122 : 36, letterAt = isPhone ? 52 : 38;
  g.fillStyle = '#ffbe73';
  circle(letterAt, middle, isPhone ? 25 : 18);
  g.fillStyle = '#1d0f08';
  g.textAlign = 'center';
  g.font = `650 ${isPhone ? 26 : 20}px Geologica`;
  g.fillText('T', letterAt, middle + (isPhone ? 9 : 7));
  g.textAlign = 'left';
  g.fillStyle = '#f7efe3';
  g.font = `600 ${isPhone ? 46 : 36}px Geologica`;
  g.fillText(name, isPhone ? 92 : 68, middle + (isPhone ? 16 : 13));
  if (isPhone) {
    g.globalAlpha = 0.7;
    pill(W / 2 - 58, H - 19, 116, 6, 3);
    g.globalAlpha = 1;
  } else {
    // The list of chats beside it.
    g.fillStyle = '#0b2832';
    g.fillRect(0, top, side, H);
    for (let k = 0; k < 5; k++) {
      const y = top + 44 + k * 76;
      if (!k) { g.fillStyle = '#14485a'; g.fillRect(0, y - 38, side, 76); }
      g.fillStyle = ['#ffbe73', '#57b3a6', '#c97b62', '#8fa9c9', '#d8b65e'][k];
      circle(42, y, 20);
      g.fillStyle = 'rgba(247,239,227,.55)';
      pill(76, y - 13, [96, 74, 108, 84, 92][k], 9, 4);
      g.fillStyle = 'rgba(247,239,227,.25)';
      pill(76, y + 6, [112, 98, 80, 106, 70][k], 7, 3);
    }
  }

  // The messages, from the newest at the bottom up.
  const size = 30 * zoom, lineHeight = 38 * zoom;
  let y = H - (isPhone ? 48 : 20);
  for (let m = log.length - 1; m >= 0; m--) {
    g.font = `450 ${size}px Geologica`;
    const lines = [''];
    for (const word of MESSAGES[log[m]].split(' ')) {
      const longer = (lines.at(-1) + ' ' + word).trim();
      if (g.measureText(longer).width > W - side - 92) lines.push(word);
      else lines[lines.length - 1] = longer;
    }
    const h = lines.length * lineHeight + 26, w = Math.max(...lines.map((l) => g.measureText(l).width)) + 40;
    const isNewest = m === log.length - 1;
    if (y - h < top + 12) break;
    g.fillStyle = isNewest ? '#ffbe73' : '#27606c';
    pill(side + 22, y - h, w, h, 22);
    g.fillStyle = isNewest ? '#1d0f08' : '#f7efe3';
    lines.forEach((l, k) => g.fillText(l, side + 42, y - h + 12 + size * 0.98 + k * lineHeight));
    y -= h + 14;
  }
  picture.needsUpdate = true;
}
