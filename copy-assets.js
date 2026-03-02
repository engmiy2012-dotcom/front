import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  statSync,
  rmSync,
  existsSync,
} from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const sourceDir = join(__dirname, "..", "dist", "assets");
const targetDir = join(
  __dirname,
  "..",
  "..",
  "..",
  "..",
  "museum-shop-assets",
  "assets",
);

function cleanDirectory(dir) {
  try {
    if (existsSync(dir)) {
      console.log("Cleaning old assets...");
      rmSync(dir, { recursive: true, force: true });
      console.log("✓ Old assets removed");
    }
  } catch (error) {
    console.error("Error cleaning directory:", error.message);
  }
}

function copyRecursive(src, dest) {
  try {
    mkdirSync(dest, { recursive: true });

    const entries = readdirSync(src);

    for (const entry of entries) {
      const srcPath = join(src, entry);
      const destPath = join(dest, entry);

      if (statSync(srcPath).isDirectory()) {
        copyRecursive(srcPath, destPath);
      } else {
        copyFileSync(srcPath, destPath);
        console.log(`Copied: ${entry}`);
      }
    }
  } catch (error) {
    console.error("Error copying assets:", error.message);
  }
}

// Clean old assets first
cleanDirectory(targetDir);

// Copy new assets
console.log("Copying new assets to public directory...");
copyRecursive(sourceDir, targetDir);
console.log("✓ Assets copied successfully!");
