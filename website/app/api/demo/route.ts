import { getExampleDemo } from "../../../lib/demo-utils"
import { NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { example } = await request.json()
    const demo = await getExampleDemo(example)
    return NextResponse.json({ success: true, demo })
  } catch (error) {
    return NextResponse.json(
      { success: false, error: (error as Error).message },
      { status: 500 },
    )
  }
}
