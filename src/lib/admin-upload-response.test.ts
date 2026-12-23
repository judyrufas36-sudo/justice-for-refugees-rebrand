import { describe, expect, it } from "vitest";
import { parseAdminUploadResponse } from "./admin-upload-response";

describe("parseAdminUploadResponse", () => {
  it("reports an empty response without exposing a JSON parse error", async () => {
    await expect(
      parseAdminUploadResponse(new Response(null, { status: 500 })),
    ).rejects.toThrow("empty response (HTTP 500)");
  });

  it("reports a non-JSON response with its HTTP status", async () => {
    await expect(
      parseAdminUploadResponse(
        new Response("<html>error</html>", { status: 502 }),
      ),
    ).rejects.toThrow("invalid response (HTTP 502)");
  });

  it("accepts a valid upload response", async () => {
    const response = new Response(
      JSON.stringify({
        uploaded: [
          {
            url: "https://example.blob.vercel-storage.com/image.jpg",
            name: "image.jpg",
            type: "image/jpeg",
          },
        ],
      }),
      { status: 201, headers: { "Content-Type": "application/json" } },
    );

    await expect(parseAdminUploadResponse(response)).resolves.toEqual({
      uploaded: [
        {
          url: "https://example.blob.vercel-storage.com/image.jpg",
          name: "image.jpg",
          type: "image/jpeg",
        },
      ],
    });
  });
});
