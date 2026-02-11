import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/rbac';
import { fetchAllPlantsForExport, buildPlantExcelBuffer } from '@/lib/export';

export async function GET() {
  try {
    const session = await getServerSession(authOptions);

    if (!session?.user) {
      console.warn('[plants/export] Unauthorized access attempt');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 },
      );
    }

    if (!isAdmin(session.user.role)) {
      console.warn(
        `[plants/export] Forbidden access attempt by user ${session.user.id} (role: ${session.user.role})`,
      );
      return NextResponse.json(
        { error: 'Forbidden: Only administrators can export plant data' },
        { status: 403 },
      );
    }

    console.log(
      `[plants/export] Export initiated by admin ${session.user.email} (${session.user.id})`,
    );

    const rows = await fetchAllPlantsForExport();

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'No plant data available for export' },
        { status: 404 },
      );
    }

    const buffer = await buildPlantExcelBuffer(rows);

    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `plants-export-${timestamp}.xlsx`;

    console.log(
      `[plants/export] Successfully generated export: ${rows.length} plants, ${(buffer.byteLength / 1024).toFixed(2)} KB`,
    );

    const uint8 = new Uint8Array(buffer);

    const response = new Response(uint8, {
      status: 200,
      headers: {
        'Content-Type':
          'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': String(buffer.byteLength),
        'Cache-Control': 'no-store',
      },
    });

    return response;
  } catch (error) {
    console.error('[plants/export] Export failed:', error);

    return NextResponse.json(
      { error: 'Internal server error while generating export' },
      { status: 500 },
    );
  }
}
