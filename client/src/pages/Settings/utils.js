import fox from "../../assets/avatars/fox.svg";
import owl from "../../assets/avatars/owl.svg";
import cat from "../../assets/avatars/cat.svg";
import frog from "../../assets/avatars/frog.svg";
import mountain from "../../assets/avatars/mountain.svg";
import planet from "../../assets/avatars/planet.svg";
import panda from "../../assets/avatars/panda.svg";
import penguin from "../../assets/avatars/penguin.svg";
import rabbit from "../../assets/avatars/rabbit.svg";
import octopus from "../../assets/avatars/octopus.svg";
import cactus from "../../assets/avatars/cactus.svg";
import rocket from "../../assets/avatars/rocket.svg";

export const AVATARS = [
  { name: "Fox", src: fox },
  { name: "Owl", src: owl },
  { name: "Cat", src: cat },
  { name: "Frog", src: frog },
  { name: "Panda", src: panda },
  { name: "Penguin", src: penguin },
  { name: "Rabbit", src: rabbit },
  { name: "Octopus", src: octopus },
  { name: "Mountain", src: mountain },
  { name: "Planet", src: planet },
  { name: "Cactus", src: cactus },
  { name: "Rocket", src: rocket },
];

export const UPLOAD_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
export const UPLOAD_LIMIT = 5 * 1024 * 1024;
export function uploadError(file) {
  if (!UPLOAD_TYPES.includes(file.type)) return "Choose a PNG, JPEG, WebP or GIF picture.";
  if (file.size > UPLOAD_LIMIT) return "Choose a picture of 5 MB or less.";
  return "";
}
