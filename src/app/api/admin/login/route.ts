import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import {
  ADMIN_COOKIE_NAME,
  ADMIN_SESSION_TTL_SECONDS,
  AdminConfigurationError,
  createAdminSession,
  getAdminConfiguration,
  safeEqual,
} from "@/lib/admin-session";
import { isSameOriginRequest } from "@/lib/request-security";

const credentialsSchema = z
  .object({
    email: z.string().trim().email().max(254),
    password: z.string().min(1).max(1024),
  })
  .strict();

export async function POST(request: NextRequest) {
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ error: "Request origin was rejected." }, { status: 403 });
  }

  let credentials: unknown;
  try {
    credentials = await request.json();
  } catch {
    return NextResponse.json({ error: "Request body must be valid JSON." }, { status: 400 });
  }

  const parsed = credentialsSchema.safeParse(credentials);
  if (!parsed.success) {
    return NextResponse.json({ error: "Enter a valid email and password." }, { status: 400 });
  }

  try {
    const config = getAdminConfiguration();
    if (!config) {
      return NextResponse.json(
        { error: "Admin access is not configured. Set the required environment variables." },
        { status: 503 },
      );
    }

    const emailMatches = safeEqual(
      parsed.data.email.toLowerCase(),
      config.email,
    );
    const passwordMatches = safeEqual(parsed.data.password, config.password);
    if (!emailMatches || !passwordMatches) {
      return NextResponse.json({ error: "Email or password is incorrect." }, { status: 401 });
    }

    const response = NextResponse.json({ authenticated: true });
    response.cookies.set(
      ADMIN_COOKIE_NAME,
      createAdminSession(config.email, config.sessionSecret),
      {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: ADMIN_SESSION_TTL_SECONDS,
      },
    );
    return response;
  } catch (error) {
    if (error instanceof AdminConfigurationError) {
      return NextResponse.json({ error: error.message }, { status: 503 });
    }

    console.error("Admin login failed.", error);
    return NextResponse.json({ error: "Unable to sign in right now." }, { status: 500 });
  }
}
