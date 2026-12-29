// Outside: a Mughal garden at dusk, with mosques across the water. Built in this order.
import { createSky } from "./sky.js";
import { buildMosques } from "./mosques.js";
import { buildGrounds } from "./grounds.js";
import { createFountains } from "./fountains.js";
import { createBirds } from "./birds.js";

export function buildGarden(scene) {
  const sky = createSky(scene);
  buildMosques(scene);
  const grounds = buildGrounds(scene);
  const fountains = createFountains(scene, grounds.fountains);
  const birds = createBirds(scene);
  return (time, camera) => {
    sky(time, camera);
    grounds.animate(time);
    fountains(time);
    birds(time);
  };
}
