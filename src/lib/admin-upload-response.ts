export type AdminUploadResult = {
  uploaded?: Array<{ url: string; name: string; type: string }>;
  error?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isUploadedFile(value: unknown): value is {
  url: string;
  name: string;
  type: string;
} {
  return (
    isRecord(value) &&
    typeof value.url === "string" &&
    typeof value.name === "string" &&
    typeof value.type === "string"
  );
}

export async function parseAdminUploadResponse(
  response: Response,
): Promise<AdminUploadResult> {
  const body = await response.text();
  if (!body.trim()) {
    throw new Error(
      `The upload service returned an empty response (HTTP ${response.status}).`,
    );
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    throw new Error(
      `The upload service returned an invalid response (HTTP ${response.status}).`,
    );
  }

  if (!isRecord(parsed)) {
    throw new Error("The upload service returned an invalid response.");
  }

  if (typeof parsed.error === "string") {
    return { error: parsed.error };
  }

  if (
    Array.isArray(parsed.uploaded) &&
    parsed.uploaded.every(isUploadedFile)
  ) {
    return { uploaded: parsed.uploaded };
  }

  throw new Error("The upload service returned an invalid response.");
}
