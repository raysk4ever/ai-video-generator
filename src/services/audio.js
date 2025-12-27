// 
import { execFile } from "child_process";
import fs from "fs";
import { writeSceneSubtitle } from "./subtitle.js";

const PYTHON = process.env.TTS_PYTHON;
const SCRIPT = process.env.XTTS_SCRIPT;

export async function generateAudio(scenes, lang, outputDir = "output") {
  const audioDir = `${outputDir}/audio`;
  fs.mkdirSync(audioDir, { recursive: true });

  const paths = [];

  for (let i = 0; i < scenes.length; i++) {
    console.log(`🎤 [${i}/${scenes.length}] Generating audio for scene:`, scenes[i]);

    const outPath = `${audioDir}/scene_${i}.wav`;

    await execFilePromise(PYTHON, [SCRIPT, scenes[i], lang, outPath]);
    writeSceneSubtitle(scenes[i], outPath, `${audioDir}/scene_${i}.srt`);
    paths.push(outPath);
  }
  console.log("✅ All audio generated:", paths);
  return paths;
}

function execFilePromise(cmd, args) {
  return new Promise((res, rej) => {
    execFile(cmd, args, (err) => {
      if (err) rej(err);
      else res();
    });
  });
}
