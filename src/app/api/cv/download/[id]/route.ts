import { NextRequest, NextResponse } from "next/server";
import { readFileSync } from "fs";
import { join, resolve, relative } from "path";

const CV_ROOT = join(process.cwd(), "public", "assets", "pdf", "cv");

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Invalid file ID" }, { status: 400 });
    }

    // Decode the URL-encoded ID (handles spaces, special chars in filenames)
    const decodedId = decodeURIComponent(id);

    // Normalize the path to prevent directory traversal
    const requestedPath = join(CV_ROOT, decodedId);
    const resolvedRequested = resolve(requestedPath);
    const resolvedRoot = resolve(CV_ROOT);

    // Strict path validation - ensure the requested file is within CV_ROOT
    if (!resolvedRequested.startsWith(resolvedRoot)) {
      return NextResponse.json({ error: "Invalid file path" }, { status: 403 });
    }

    // Additional check: relative path should not contain '..'
    const relativePath = relative(resolvedRoot, resolvedRequested);
    if (relativePath.startsWith("..") || relativePath.includes("..")) {
      return NextResponse.json({ error: "Invalid file path" }, { status: 403 });
    }

    // Check if file exists and is a PDF
    const fs = await import("fs");
    if (!fs.existsSync(resolvedRequested)) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    const stats = fs.statSync(resolvedRequested);
    if (!stats.isFile()) {
      return NextResponse.json({ error: "Not a file" }, { status: 400 });
    }

    if (!decodedId.endsWith(".pdf")) {
      return NextResponse.json({ error: "Only PDF files allowed" }, { status: 400 });
    }

    // Read and serve the file
    const fileBuffer = readFileSync(resolvedRequested);
    const filename = decodedId.split("/").pop() || "cv.pdf";

    return new NextResponse(fileBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Content-Length": stats.size.toString(),
        "Cache-Control": "private, max-age=0, must-revalidate",
      },
    });
  } catch (error) {
    console.error("CV download error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}