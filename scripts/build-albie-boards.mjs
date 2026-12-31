// Generates DALI Two's light board from the main website chalkboard artwork.
// The website SVG is the shared scribble source. Only the drawing colour and
// pencil texture change, so both boards keep the same layout and scale.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = fs.readFileSync(path.join(root, "albie-2/albie-site-chalkboard.svg"), "utf8");
const start = source.indexOf('<g fill="none" filter="url(#site-chalk)"');
const end = source.lastIndexOf("</svg>");
if (start < 0 || end < start) throw new Error("chalkboard artwork not found");

let art = source.slice(start, end).trim();
art = art.replaceAll("#F3EFE3", "#4A3F8F");
art = art.replaceAll('filter="url(#site-chalk)"', 'filter="url(#pencil)"');
art = art.replace(
  '<g fill="none" filter="url(#pencil)" stroke="#4A3F8F" stroke-width="1.1" opacity="0.28">',
  '<g fill="none" filter="url(#pencil)" stroke="#4A3F8F" stroke-width="1.1" opacity="0.46">'
);
art = art.replace(
  '<g filter="url(#pencil)" opacity="0.36">',
  '<g filter="url(#pencil)" opacity="0.52">'
);
if (!art.includes('opacity="0.46"') || !art.includes('opacity="0.52"')) {
  throw new Error("expected artwork opacity markers were not updated");
}

const light = [
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 760" width="400" height="760">',
  "<defs>",
  '<filter id="pencil" x="-3%" y="-3%" width="106%" height="106%">',
  '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" result="n"/>',
  '<feDisplacementMap in="SourceGraphic" in2="n" scale="1.1" xChannelSelector="R" yChannelSelector="G"/>',
  "</filter>",
  '<filter id="grain" x="0" y="0" width="100%" height="100%">',
  '<feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="7"/>',
  '<feColorMatrix type="matrix" values="0 0 0 0 0.36  0 0 0 0 0.30  0 0 0 0 0.42  0 0 0 0.16 0"/>',
  "</filter>",
  "</defs>",
  '<rect width="400" height="760" filter="url(#grain)" opacity="0.55"/>',
  art,
  "</svg>",
  "",
].join("\n");

const out = path.join(root, "albie-2/albie-lightboard.svg");
if (process.argv.includes("--check")) {
  const current = fs.readFileSync(out, "utf8");
  if (current !== light) {
    console.error("albie-lightboard.svg is out of date with the shared chalkboard artwork");
    process.exit(1);
  }
  console.log("Light board matches the shared chalkboard artwork.");
} else {
  fs.writeFileSync(out, light);
  console.log("Wrote", out);
}
