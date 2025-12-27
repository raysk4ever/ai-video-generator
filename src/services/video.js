import { exec } from "child_process";

export async function createVideo(images, audios) {
  // 
  const cmd = `
ffmpeg -y -loop 1 -i ${images[0]} -i ${audios[0]} \
-c:v libx264 -tune stillimage -shortest -pix_fmt yuv420p output/final.mp4
  `;
  await execPromise(cmd);
}

function execPromise(cmd) {
  return new Promise((res, rej) =>
    exec(cmd, (err) => (err ? rej(err) : res()))
  );
}
