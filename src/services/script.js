// import OpenAI from "openai";
import ollama from "ollama";
import fs from "fs";

// const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const llm = ollama;
/**
 * Generate structured video plan
 * @param {string} options.outputDir - Directory to save the video plan
 * @param {string} options.topic - Topic of the video
 * @param {string} [options.language=English] - Language of the video
 * @param {number} [options.imageCount=5] - Number of images/scenes in the video
 * @param {string} [options.imageStyle=cinematic] - Style of the images cinematic, cartoon, realistic, etc.
 * 
 */
async function generateVideoPlan({ outputDir, topic, language = "English", imageCount = 5, imageStyle = "cinematic" }) {
  const systemPrompt = `
You are a professional short-form video script writer.
Create engaging, cinematic YouTube Shorts style content.
You must output valid JSON only.

Format:
{
  "title": "...",
  "language": "...",
  "script": ["scene 1 narration", "scene 2 narration", ...],
  "image_prompts": ["prompt 1", "prompt 2", ...],
  "hashtags": ["#tag1", "#tag2", ...],
  "category": "...",
  "description": "..."
}
  Rules:
- language must be respected
- narration must be engaging, informative, and concise
- number of scenes must be exactly ${imageCount}
- title should be catchy and relevant to the topic
- description should be a detailed summary of the video content
- hashtags should be relevant to the topic and popular on social media

IMAGE PROMPT RULES:
- image_prompts must be highly detailed, cinematic, and grounded in the corresponding script line
- each image prompt must describe:
  • main subject (who/what)
  • environment/location
  • camera framing (close-up, wide shot, over-the-shoulder, etc.)
  • lighting (soft, dramatic, neon, natural, warm, cold, etc.)
  • mood/emotion
  • color palette
  • visual style (must include: ${imageStyle})
- image prompts must NOT be abstract or conceptual — they must describe a specific visible scene
- image prompts must be in English only
- image prompts must visually match the narration exactly and feel like a frame from a movie or documentary

`;

  const userPrompt = `
Topic: ${topic}
Language: ${language}
Number of scenes: ${imageCount}
`;
  const response = await llm.chat({
    model: "qwen2.5:7b",
    messages: [
      { role: "system", content: systemPrompt },
      { role: "user", content: userPrompt }
    ],
    // temperature: 0.7
  })
  console.log('response', response.message.content);
  savePlan(JSON.parse(response.message.content), outputDir);
  return JSON.parse(response.message.content);
  // const content = res.choices[0].message.content;
  // const res = await openai.chat.completions.create({
  //   model: "qwen2.5:7b",
  //   messages: [
  //     { role: "system", content: systemPrompt },
  //     { role: "user", content: userPrompt }
  //   ],
  //   temperature: 0.7
  // });

  // const content = res.choices[0].message.content;

  // return JSON.parse(content);
}

/**
 * Save result to disk
 */
function savePlan(plan, outputDir = "output") {
  const outputPath = `${outputDir}/video-plan.json`
  console.log("Saving video plan to", outputPath);
  fs.writeFileSync(outputPath, JSON.stringify(plan, null, 2));
  console.log("Saved video-plan.json");
}

/**
 * CLI
 */
// const topic = process.argv[2];
// const language = process.argv[3] || "English";
// const imageCount = parseInt(process.argv[4] || "5");

// if (!topic) {
//   console.error("Usage: node video-generator.js \"Topic\" [Language] [imageCount]");
//   process.exit(1);
// }

// (async () => {
//   console.log("Generating video plan...");
//   const plan = await generateVideoPlan({ topic, language, imageCount });
//   savePlan(plan);

//   console.log("\n🎬 Video Plan Generated:");
//   console.log(`Title: ${plan.title}`);
//   plan.script.forEach((s, i) => {
//     console.log(`\nScene ${i + 1}`);
//     console.log("Narration:", s);
//     console.log("Image:", plan.image_prompts[i]);
//   });
// })();

export { generateVideoPlan, savePlan };







// OLD prompt section
// Rules:
// - language must be respected
// - narration must be engaging, informative, and concise
// - number of scenes must be exactly ${imageCount}
// - title should be catchy and relevant to the topic
// - description should be a detailed summary of the video content
// - hashtags should be relevant to the topic and popular on social media
// - image prompts should be very detailed so they can be used to generate images and prompt the viewer's imagination. make sure they align with the narration and should be in english and include the style: ${imageStyle}