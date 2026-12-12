/* Module boot: loads the local three.js module build + GLTF loader, then the classic game scripts in order. */
import * as THREE from "three";
import { GLTFLoader } from "../vendor/jsm/loaders/GLTFLoader.js";
import { RoomEnvironment } from "../vendor/jsm/environments/RoomEnvironment.js";
import { Reflector } from "../vendor/jsm/objects/Reflector.js";
import { MeshoptDecoder } from "../vendor/jsm/libs/meshopt_decoder.module.js";

window.THREE = THREE;
window.GLTFLoader = GLTFLoader;
window.RoomEnvironment = RoomEnvironment;
window.Reflector = Reflector;
window.MeshoptDecoder = MeshoptDecoder;

const scripts = ["js/audio.js", "js/minigames.js", "js/mg2.js", "js/mg2_treadmill.js", "js/mg2_kit.js", "js/mg2_cardio.js", "js/mg2_stack.js", "js/mg2_free.js", "js/screens_v2.js", "js/character.js", "js/title_v2.js", "js/stations.js", "js/form.js", "js/scene.js", "js/game.js"];
for (const src of scripts) {
  await new Promise((res, rej) => {
    const s = document.createElement("script");
    s.src = src; s.onload = res; s.onerror = () => rej(new Error("load failed: " + src));
    document.body.appendChild(s);
  });
}
window.Game.start();
