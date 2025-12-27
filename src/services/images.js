import { execFile } from "child_process";
import fs from "fs";

const PYTHON = process.env.PYTHON;
const SCRIPT = process.env.DIFFUSER_SCRIPT;

// need to show logs while executing the script
export async function generateImages(scenes, outputDir = "output") {
  // fs.mkdirSync("output/images", { recursive: true });
  const paths = [];

  for (let i = 0; i < scenes.length; i++) {
    console.log(`🧑‍🎨 [${i}/${scenes.length}] Generating image for scene:`, scenes[i]);
    const path = `${outputDir}/images/scene_${i}.png`;
    await execFilePromise(PYTHON, [SCRIPT, `"${scenes[i]}"`, path]);
    paths.push(path);
  }
  console.log("✅ All images generated:", paths);

  return paths;
}

function execFilePromise(cmd, args) {
  return new Promise((res, rej) => {
    execFile(cmd, args, (err) => (err ? rej(err) : res()));
  });
}
