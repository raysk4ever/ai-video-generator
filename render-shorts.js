import dotenv from "dotenv";
dotenv.config();
import fs from "fs";
import path from "path";
import OpenAI from "openai";
import { execSync } from "child_process";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const OUTPUT_DIR = "./output";
const AUDIO_DIR = path.join(OUTPUT_DIR, "audio");
const IMAGE_DIR = path.join(OUTPUT_DIR, "images");
const SUBS_FILE = path.join(OUTPUT_DIR, "subs.srt");

fs.mkdirSync(AUDIO_DIR, { recursive: true });
fs.mkdirSync(IMAGE_DIR, { recursive: true });

async function generateTTS(text, index) {
  const response = await openai.audio.speech.create({
    model: "gpt-4o-mini-tts",
    voice: "alloy",
    input: text
  });
  const buffer = Buffer.from(await response.arrayBuffer());
  const file = path.join(AUDIO_DIR, `scene-${index}.mp3`);
  fs.writeFileSync(file, buffer);
  return file;
}

async function generateImage(prompt, index) {
  const result = await openai.images.generate({
    model: "gpt-image-1",
    prompt,
    size: "1024x1024"
  });
  const buffer = Buffer.from(result.data[0].b64_json, "base64");
  const file = path.join(IMAGE_DIR, `scene-${index}.png`);
  fs.writeFileSync(file, buffer);

}

function buildSubs(script) {
  let t = 0;
  let srt = "";
  script.forEach((line, i) => {
    const start = t;
    const duration = Math.max(2, line.length / 15);
    const end = start + duration;
    srt += `${i + 1}\n${fmt(start)} --> ${fmt(end)}\n${line}\n\n`;
    t = end;
  });
  fs.writeFileSync(SUBS_FILE, srt);
}

function fmt(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, "0");
  const m = String(Math.floor(sec / 60) % 60).padStart(2, "0");
  const s = String(Math.floor(sec % 60)).padStart(2, "0");
  const ms = "000";
  return `${h}:${m}:${s},${ms}`;
}

function combineAudio(count) {
  // const list = Array.from({ length: count }, (_, i) => `file '${path.join(AUDIO_DIR, `scene-${i}.mp3`)}'`).join("\n");
  const list = Array.from({ length: count }, (_, i) => `file 'scene-${i}.mp3'`).join("\n");
  fs.writeFileSync(path.join(AUDIO_DIR, "audio.txt"), list);
  execSync(`ffmpeg -y -f concat -safe 0 -i ${AUDIO_DIR}/audio.txt -c copy ${AUDIO_DIR}/combined.mp3`);
}

function buildVideo(count) {
  // const list = Array.from({ length: count }, (_, i) => `file '${path.join(IMAGE_DIR, `scene-${i}.png`)}'\nduration 3`).join("\n");
  // const list = Array.from({ length: count }, (_, i) => `file 'scene-${i}.png'\nduration 3`).join("\n");

  // fs.writeFileSync(`${OUTPUT_DIR}/slides.txt`, list);

  const cmd = `
ffmpeg -y \
  -f concat -safe 0 -i ${OUTPUT_DIR}/slides.txt \
  -i ./${AUDIO_DIR}/combined.mp3 \
  -vf "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,zoompan=z='min(zoom+0.0015,1.1)':d=90:s=1080x1920,subtitles=${SUBS_FILE}" \
  -c:v libx264 -pix_fmt yuv420p -shortest ${OUTPUT_DIR}/shorts.mp4
`;
  execSync(cmd, { stdio: "inherit" });
}

async function main() {
  const plan = JSON.parse(fs.readFileSync("video-plan.json", "utf-8"));

  // for (let i = 0; i < plan.script.length; i++) {
  //   await generateTTS(plan.script[i], i);
  //   await generateImage(plan.image_prompts[i], i);
  // }

  // buildSubs(plan.script);
  // combineAudio(plan.script.length);
  buildVideo(plan.script.length);

  console.log("📱 Shorts video created: output/shorts.mp4");
}

main();

// खुदाई के उपकरण और निर्माण सामग्री के बीच एक सुंदर पहाड़ी परिदृश्य
// generateImage("खुदाई के उपकरण और निर्माण सामग्री के बीच एक सुंदर पहाड़ी परिदृश्य", 2)
