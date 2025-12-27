import dotenv from "dotenv";
dotenv.config();
import OpenAI from "openai";
import fs from "fs";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Generate structured video plan
 */
async function generateVideoPlan({ topic, language = "English", imageCount = 5 }) {
  const systemPrompt = `
You are a professional short-form video script writer.
Create engaging, cinematic YouTube Shorts style content.
You must output valid JSON only.

Format:
{
  "title": "...",
  "language": "...",
  "script": ["scene 1 narration", "scene 2 narration", ...],
  "image_prompts": ["prompt 1", "prompt 2", ...]
}

Rules:
- script and image_prompts must be same length
- language must be respected
- narration must be engaging, informative, and concise
- image prompts should be vivid and descriptive
`;

  const userPrompt = `
Topic: ${topic}
Language: ${language}
Number of scenes: ${imageCount}
`;

  const res = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    temperature: 0.7
  });

  const content = res.choices[0].message.content;

  return JSON.parse(content);
}

/**
 * Save result to disk
 */
function savePlan(plan) {
  fs.writeFileSync("video-plan.json", JSON.stringify(plan, null, 2));
  console.log("Saved video-plan.json");
}

/**
 * CLI
 */
const topic = process.argv[2];
const language = process.argv[3] || "English";
const imageCount = parseInt(process.argv[4] || "5");

if (!topic) {
  console.error("Usage: node video-generator.js \"Topic\" [Language] [imageCount]");
  process.exit(1);
}

(async () => {
  console.log("Generating video plan...");
  const plan = await generateVideoPlan({ topic, language, imageCount });
  savePlan(plan);

  console.log("\n🎬 Video Plan Generated:");
  console.log(`Title: ${plan.title}`);
  plan.script.forEach((s, i) => {
    console.log(`\nScene ${i + 1}`);
    console.log("Narration:", s);
    console.log("Image:", plan.image_prompts[i]);
  });
})();
