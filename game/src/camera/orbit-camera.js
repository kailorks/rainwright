// A slow walk round the aeroplane, for the title, the hangar and the end of a sortie.
export function circle(camera, at, { angle, far, high, aimUp = 0.6, fov = 46 }) {
  camera.position.set(at.x + Math.sin(angle) * far, at.y + high, at.z + Math.cos(angle) * far);
  camera.up.set(0, 1, 0); camera.lookAt(at.x, at.y + aimUp, at.z); camera.fov = fov; camera.near = 0.5;
}
