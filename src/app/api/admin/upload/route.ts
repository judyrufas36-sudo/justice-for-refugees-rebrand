import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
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

const maximumFileSize = 15 * 1024 * 1024;
const uploadPathPattern =
  /^[a-z0-9-]{1,60}-[0-9a-f]{8}\.(jpg|png|webp|gif|pdf)$/;

class UploadRequestError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = "UploadRequestError";
  }
}

async function handleLocalUpload(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json(
      { error: "Request origin was rejected." },
      { status: 403 },
    );
  }

  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Sign in to upload files." },
      { status: 401 },
    );
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "The upload body is invalid." },
      { status: 400 },
    );
  }

  const files = form
    .getAll("files")
    .filter((value): value is File => value instanceof File);
  if (!files.length) {
    return NextResponse.json(
      { error: "Choose at least one file." },
      { status: 400 },
    );
  }

  for (const file of files) {
    if (!allowedTypes[file.type]) {
      return NextResponse.json(
        { error: `${file.name} is not a supported image or PDF file.` },
        { status: 415 },
      );
    }

    if (file.size > maximumFileSize) {
      return NextResponse.json(
        { error: `${file.name} is larger than 15 MB.` },
        { status: 413 },
      );
    }
  }

  const uploadDir = path.join(process.cwd(), "public", "upload");
  const uploaded: Array<{ url: string; name: string; type: string }> = [];
  try {
    await mkdir(uploadDir, { recursive: true });
  } catch (error) {
    console.error("Could not create the local admin upload directory.", error);
    return NextResponse.json(
      { error: "The local upload directory could not be created." },
      { status: 500 },
    );
  }

  for (const file of files) {
    const baseName =
      file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 60) || "jreno-file";
    const extension = allowedTypes[file.type];
    const fileName = `${baseName}-${randomUUID().slice(0, 8)}.${extension}`;

    try {
      await writeFile(
        path.join(uploadDir, fileName),
        Buffer.from(await file.arrayBuffer()),
      );
      uploaded.push({
        url: `/upload/${encodeURIComponent(fileName)}`,
        name: file.name,
        type: file.type,
      });
    } catch (error) {
      console.error("Local admin media upload failed.", error);
      return NextResponse.json(
        { error: "The file could not be saved locally. Please try again." },
        { status: 500 },
      );
    }
  }

  return NextResponse.json({ uploaded }, { status: 201 });
}

export async function POST(request: NextRequest) {
  if (request.headers.get("content-type")?.includes("multipart/form-data")) {
    if (process.env.NODE_ENV === "production") {
      return NextResponse.json(
        { error: "Use direct media upload to save files in production." },
        { status: 400 },
      );
    }
    return handleLocalUpload(request);
  }

  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json(
      {
        error:
          "Connect a public Vercel Blob store and add its read-write token to enable media uploads.",
      },
      { status: 503 },
    );
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json(
      { error: "The upload request is invalid." },
      { status: 400 },
    );
  }

  try {
    const response = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        if (!isSameOriginRequest(request)) {
          throw new UploadRequestError("Request origin was rejected.", 403);
        }

        if (!(await isAdminAuthenticated())) {
          throw new UploadRequestError("Sign in to upload files.", 401);
        }

        if (!uploadPathPattern.test(pathname)) {
          throw new UploadRequestError("The upload filename is invalid.", 400);
        }

        return {
          allowedContentTypes: Object.keys(allowedTypes),
          maximumSizeInBytes: maximumFileSize,
          addRandomSuffix: false,
        };
      },
    });

    return NextResponse.json(response);
  } catch (error) {
    if (error instanceof UploadRequestError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }

    console.error("Admin media upload authorization failed.", error);
    return NextResponse.json(
      { error: "Unable to authorize this media upload. Please try again." },
      { status: 502 },
    );
  }
}
