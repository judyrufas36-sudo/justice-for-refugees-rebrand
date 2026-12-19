import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-session";
import {
  DatabaseConfigurationError,
  getSiteContent,
  isTidbConfigured,
  saveSiteContent,
} from "@/lib/database";
import { siteContentSchema } from "@/lib/content-schema";
import { isSameOriginRequest } from "@/lib/request-security";

export async function GET() {
  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Sign in to manage website content." }, { status: 401 });
    }

    return NextResponse.json({
      content: await getSiteContent(),
      persistenceConfigured: isTidbConfigured(),
    });
  } catch (error) {
    if (error instanceof DatabaseConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }

    console.error("Admin content read failed.", error);
    return NextResponse.json({ error: "Unable to load website content." }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  }

  try {
    if (!(await isAdminAuthenticated())) {
      return NextResponse.json({ error: "Sign in to manage website content." }, { status: 401 });
    }

    const contentLength = Number(request.headers.get("content-length") ?? 0);
    if (contentLength > 100_000) {
      return NextResponse.json({ error: "Content payload is too large." }, { status: 413 });
    }

    let rawBody: string;
    try {
      rawBody = await request.text();
    } catch {
      return NextResponse.json({ error: "Unable to read the request body." }, { status: 400 });
    }

    if (Buffer.byteLength(rawBody, "utf8") > 100_000) {
      return NextResponse.json({ error: "Content payload is too large." }, { status: 413 });
    }

    let payload: unknown;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
    }

    const parsed = siteContentSchema.safeParse(payload);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Some content fields are invalid.", details: parsed.error.issues },
        { status: 400 },
      );
    }

    await saveSiteContent(parsed.data);
    return NextResponse.json({ saved: true });
  } catch (error) {
    if (error instanceof DatabaseConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }

    console.error("Admin content save failed.", error);
    return NextResponse.json({ error: "Unable to save website content." }, { status: 500 });
  }
}
