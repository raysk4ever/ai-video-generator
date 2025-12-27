import fs from "fs";
import { execFileSync } from "child_process";

function getDuration(file) {
  return parseFloat(execFileSync("ffprobe", [
    "-v", "error",
    "-show_entries", "format=duration",
    "-of", "default=noprint_wrappers=1:nokey=1",
    file
  ]).toString());
}

function formatTime(t) {
  const h = String(Math.floor(t / 3600)).padStart(2, "0");
  const m = String(Math.floor((t % 3600) / 60)).padStart(2, "0");
  const s = String(Math.floor(t % 60)).padStart(2, "0");
  const ms = String(Math.floor((t * 1000) % 1000)).padStart(3, "0");
  return `${h}:${m}:${s},${ms}`;
}

export function writeSceneSubtitle(text, audioPath, outPath) {
  const dur = getDuration(audioPath);
  const srt = `1\n00:00:00,000 --> ${formatTime(dur)}\n${text}\n\n`;
  fs.writeFileSync(outPath, srt, "utf8");
}


export function mergeSRTs(sceneSrts, audioPaths, outPath) {
  let t = 0;
  let idx = 1;
  let final = "";

  for (let i = 0; i < sceneSrts.length; i++) {
    const dur = getDuration(audioPaths[i]);
    const content = fs.readFileSync(sceneSrts[i], "utf8");

    const lines = content.split("\n").filter(Boolean);
    const [_, timing, ...text] = lines;

    const [start, end] = timing.split(" --> ");

    const newStart = formatTime(t);
    const newEnd = formatTime(t + dur);

    final += `${idx++}\n${newStart} --> ${newEnd}\n${text.join("\n")}\n\n`;

    t += dur;
  }

  fs.writeFileSync(outPath, final, "utf8");
}
