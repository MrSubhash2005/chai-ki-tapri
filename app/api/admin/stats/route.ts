import { NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { requireAdminSession } from "@/lib/auth/jwt";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { errorResponse } = await requireAdminSession();
    if (errorResponse) return errorResponse;

    const stats = await TapriRepository.getStats();
    return NextResponse.json({ success: true, stats });
  } catch (e: any) {
    return NextResponse.json(
      { success: false, error: e?.message || "Failed to fetch dashboard stats." },
      { status: 500 }
    );
  }
}
