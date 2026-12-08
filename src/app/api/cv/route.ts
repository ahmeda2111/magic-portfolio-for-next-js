import { NextResponse } from "next/server";
import { readdirSync, statSync } from "fs";
import { join } from "path";

const CV_ROOT = join(process.cwd(), "public", "assets", "pdf", "cv");

interface CVItem {
  id: string;
  label: string;
  category: string;
  filename: string;
}

function getCVItems(): CVItem[] {
  const items: CVItem[] = [];

  try {
    const categories = readdirSync(CV_ROOT);

    for (const category of categories) {
      const categoryPath = join(CV_ROOT, category);
      const stat = statSync(categoryPath);

      if (!stat.isDirectory()) continue;

      const files = readdirSync(categoryPath);

      for (const file of files) {
        if (!file.endsWith(".pdf")) continue;

        const filePath = join(categoryPath, file);
        const fileStat = statSync(filePath);

        if (!fileStat.isFile()) continue;

        // Generate a readable label from the filename
        const label = file
          .replace(/\.pdf$/i, "")
          .replace(/^[a-z]+/i, "") // Remove leading name prefix like "AhmedAshrafcv"
          .replace(/([A-Z])/g, " $1") // Add space before capitals
          .replace(/^[-\s]+/, "") // Remove leading spaces/dashes
          .trim();

        const id = `${category}/${file}`;

        items.push({
          id,
          label: label || category,
          category,
          filename: file,
        });
      }
    }
  } catch (error) {
    console.error("Error reading CV directory:", error);
  }

  return items;
}

export async function GET() {
  const items = getCVItems();
  return NextResponse.json({ items });
}