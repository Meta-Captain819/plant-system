import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/rbac';
import { fetchPlantsForExport, buildPlantExcelBuffer } from '@/lib/export';

export async function GET(request: Request) {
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

    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search') || undefined;
    const siteId = searchParams.get('siteId') || undefined;
    const categoryId = searchParams.get('categoryId') || undefined;
    const serialPrefixId = searchParams.get('serialPrefixId') || undefined;
    const plantIdsParam = searchParams.get('plantIds');
    const plantIds = plantIdsParam ? plantIdsParam.split(',').filter(Boolean) : undefined;

    if (plantIds && plantIds.length > 1000) {
      return NextResponse.json(
        { error: 'Cannot export more than 1000 plants at once' },
        { status: 400 },
      );
    }

    

    const rows = await fetchPlantsForExport({
      search,
      siteId,
      categoryId,
      serialPrefixId,
      plantIds,
    });

    if (rows.length === 0) {
      return NextResponse.json(
        { error: 'No plant data available for export' },
        { status: 404 },
      );
    }

    const buffer = await buildPlantExcelBuffer(rows);

    const timestamp = new Date().toISOString().slice(0, 10);
    const filterSuffix = plantIds
      ? 'selected'
      : search || siteId || categoryId || serialPrefixId
      ? 'filtered'
      : 'all';
    const filename = `plants-export-${filterSuffix}-${timestamp}.xlsx`;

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
