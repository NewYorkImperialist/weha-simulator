// post.js: the cinematic layer (bloom, sun glow / shafts, colour grade), with a lighter tier on phones.
// Owned by the look agent. createPost returns { render(dt), resize(w, h) }. Stub: plain render.
export function createPost({ renderer, scene, camera, mobile }) {
  return { render() { renderer.render(scene, camera); }, resize() {} };
}
