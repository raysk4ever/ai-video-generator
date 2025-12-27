import fs from "fs";
import { execSync, spawnSync } from "child_process";
import path from "path";



function render({ outputDir = "output" } = {}) {
  const IMAGES_DIR = `${outputDir}/images`;
  const AUDIO_DIR = `${outputDir}/audio`;
  const SCENES_DIR = `${outputDir}/scenes`;
  const CONCAT_FILE = `${outputDir}/scenes.txt`;
  const FINAL_VIDEO = `${outputDir}/final.mp4`;
  const sceneSubtitle = path.join(outputDir, `final_subtitles.srt`);
  const FINAL_SUBTITLED_VIDEO = `${outputDir}/final_subtitled.mp4`;


  // Ensure scenes directory exists
  fs.mkdirSync(SCENES_DIR, { recursive: true });

  // Get scene indexes based on images folder
  const images = fs.readdirSync(IMAGES_DIR).filter(f => f.startsWith("scene_") && f.endsWith(".png"));
  const sceneNumbers = images
    .map(f => parseInt(f.match(/scene_(\d+)\.png/)[1], 10))
    .sort((a, b) => a - b);

  console.log("Found scenes:", sceneNumbers);

  // 1️⃣ Render each scene
  for (const i of sceneNumbers) {
    const imagePath = path.join(IMAGES_DIR, `scene_${i}.png`);
    const audioPath = path.join(AUDIO_DIR, `scene_${i}.wav`);
    const sceneVideo = path.join(SCENES_DIR, `scene_${i}.mp4`);
    console.log(`Rendering scene ${i}...`);

    const cmd = `
ffmpeg -y \
-loop 1 -i "${imagePath}" \
-i "${audioPath}" \
-c:v libx264 -tune stillimage \
-c:a aac -shortest -pix_fmt yuv420p "${sceneVideo}"
  `;

    execSync(cmd, { stdio: "inherit" });
  }

  // 2️⃣ Create concat list
  const concatLines = sceneNumbers.map(i => `file '${SCENES_DIR}/scene_${i}.mp4'`);
  fs.writeFileSync(CONCAT_FILE, concatLines.join("\n"));

  console.log("Concat list created:", CONCAT_FILE);

  // 3️⃣ Concatenate into final video
  console.log("Creating final video...");

  execSync(`ffmpeg -y \
    -f concat -safe 0 \
    -i "${CONCAT_FILE}" \
    -i "${sceneSubtitle}" \
    -c copy -c:s mov_text "${FINAL_VIDEO}"
    `, { stdio: "inherit" });
  
  // 4️⃣ Burn in subtitles (optional)
  console.log("Burning in subtitles...");
  spawnSync("ffmpeg", [
    "-y",
    "-i", `${FINAL_VIDEO}`,
    "-vf", `subtitles=${sceneSubtitle}:force_style='FontName=Arial,FontSize=8,PrimaryColour=&HFFFFFF&'`,
    `${FINAL_SUBTITLED_VIDEO}`
  ], { stdio: "inherit" });


  console.log("✅ Final video created:", FINAL_VIDEO);
}

export { render };