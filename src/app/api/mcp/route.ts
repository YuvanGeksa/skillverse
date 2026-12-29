import { hostHeaderValidationResponse, originValidationResponse } from "@modelcontextprotocol/server";
import { skillVerseMcpHandler } from "@/lib/mcp/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function rejectUnsafeOrigin(request: Request) {
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL
    || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");
  const appUrl = new URL(configuredUrl);
  const hosts = [appUrl.hostname, "localhost", "127.0.0.1"];
  return hostHeaderValidationResponse(request, hosts)
    ?? originValidationResponse(request, [appUrl.origin]);
}

async function handle(request: Request) {
  const rejected = rejectUnsafeOrigin(request);
  return rejected ?? skillVerseMcpHandler.fetch(request);
}

export async function GET(request: Request) { return handle(request); }
export async function POST(request: Request) { return handle(request); }
export async function DELETE(request: Request) { return handle(request); }
