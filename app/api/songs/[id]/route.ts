import { NextRequest, NextResponse } from "next/server";
import { TapriRepository } from "@/lib/db/repository";
import { getAdminSession } from "@/lib/auth/jwt";

export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const song = await TapriRepository.getSongById(params.id);
    if (!song) {
      return NextResponse.json({ success: false, error: "Song not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, song });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const updated = await TapriRepository.updateSong(params.id, body);
    if (!updated) {
      return NextResponse.json({ success: false, error: "Song not found" }, { status: 404 });
    }
    return NextResponse.json({
      success: true,
      message: "Song updated successfully",
      song: updated,
    });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const admin = await getAdminSession();
    if (!admin) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const ok = await TapriRepository.deleteSong(params.id);
    if (!ok) {
      return NextResponse.json({ success: false, error: "Song not found" }, { status: 404 });
    }
    return NextResponse.json({ success: true, message: "Song deleted successfully" });
  } catch (e: any) {
    return NextResponse.json({ success: false, error: e.message }, { status: 500 });
  }
}
