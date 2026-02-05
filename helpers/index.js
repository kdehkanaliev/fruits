import fs from "node:fs/promises";
import path from "node:path";

const basePath = path.join(process.cwd(), "data");

export async function read(fileName) {
  const filePath = path.join(basePath, `${fileName}.json`);
  const data = await fs.readFile(filePath, "utf-8");
  return JSON.parse(data);
}

export async function write(fileName, data) {
  const filePath = path.join(basePath, `${fileName}.json`);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2));
}
