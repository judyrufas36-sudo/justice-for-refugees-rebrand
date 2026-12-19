import { NextResponse } from "next/server";
import {
  AdminConfigurationError,
  getAdminConfiguration,
  isAdminAuthenticated,
} from "@/lib/admin-session";

export async function GET() {
  try {
    const config = getAdminConfiguration();
    if (!config) {
      return NextResponse.json({ configured: false, authenticated: false });
    }

    return NextResponse.json({
      configured: true,
      authenticated: await isAdminAuthenticated(),
    });
  } catch (error) {
    if (error instanceof AdminConfigurationError) {
      return NextResponse.json(
        { error: error.message },
        { status: 503 },
      );
    }

    console.error("Unable to check admin session.", error);
    return NextResponse.json(
      { error: "Unable to check the admin session." },
      { status: 500 },
    );
  }
}
