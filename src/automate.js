import "dotenv/config";

import { generateVideoPlan } from "./services/script.js";
import { generateImages } from "./services/images.js";
import { generateAudio } from "./services/audio.js";
import { createVideo } from "./services/video.js";
import fs from 'fs'
import { render } from "./services/render.js";
import { mergeSRTs } from "./services/subtitle.js";

const topic = process.argv[2];
const lang = process.argv[3] || "en";
const imageCount = parseInt(process.argv[4]) || 5;

if (!topic) {
  console.error("❌ Please provide a topic");
  console.error("Usage: node automate.js <topic> [language] [imageCount]");
  process.exit(1);
}

// create dir for topic
const outputDir = `/Users/ravikant_singh/ravi/ai/output/${topic}`;
fs.mkdirSync(outputDir, { recursive: true });

(async () => {
  console.log("🎬 Starting pipeline");
  // for testing purpose using pre generated script
  // const script = JSON.parse(fs.readFileSync(`/Users/ravikant_singh/ravi/ai/output/${topic}/video-plan.json`, 'utf-8'));
  // console.log(plan);
  const script = await generateVideoPlan({ outputDir, topic, language: lang, imageCount });
  await Promise.all([
    generateAudio(script.script, lang, outputDir),
    generateImages(script.image_prompts, outputDir),
  ]);
  mergeSRTs(
    script.image_prompts.map((_, i) => `${outputDir}/audio/scene_${i}.srt`),
    script.image_prompts.map((_, i) => `${outputDir}/audio/scene_${i}.wav`),
    `${outputDir}/final_subtitles.srt`
  );

  render({ outputDir });

  // await createVideo(images, audio);

  console.log("✅ Done: output/final.mp4");
})();
