import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { isAdminAuthenticated } from "@/lib/admin-session";
import { isSameOriginRequest } from "@/lib/request-security";

export const runtime = "nodejs";

const allowedTypes: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "application/pdf": "pdf",
};

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Sign in to upload files." }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "The upload body is invalid." }, { status: 400 });
  }

  const files = form.getAll("files").filter((value): value is File => value instanceof File);
  if (!files.length) {
    return NextResponse.json({ error: "Choose at least one file." }, { status: 400 });
  }

  const uploadDir = path.join(process.cwd(), "public", "upload");
  await mkdir(uploadDir, { recursive: true });

  const uploaded: Array<{ url: string; name: string; type: string }> = [];

  for (const file of files) {
    const extension = allowedTypes[file.type];
    if (!extension) {
      return NextResponse.json(
        { error: `${file.name} is not a supported image or PDF file.` },
        { status: 415 },
      );
    }

    if (file.size > 15 * 1024 * 1024) {
      return NextResponse.json(
        { error: `${file.name} is larger than 15 MB.` },
        { status: 413 },
      );
    }

    const baseName = file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "jreno-file";
    const fileName = `${baseName}-${randomUUID().slice(0, 8)}.${extension}`;
    await writeFile(path.join(uploadDir, fileName), Buffer.from(await file.arrayBuffer()));
    uploaded.push({
      url: `/upload/${encodeURIComponent(fileName)}`,
      name: file.name,
      type: file.type,
    });
  }

  return NextResponse.json({ uploaded }, { status: 201 });
}
