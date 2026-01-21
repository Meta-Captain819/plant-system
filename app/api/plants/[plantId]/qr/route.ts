import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import QRCode from 'qrcode';
import { checkRateLimit } from '@/lib/ratelimit';

export const revalidate = 86400;

type Props = {
  params: Promise<{ plantId: string }>;
};

export async function GET(
  request: Request,
  { params }: Props
) {
  const { plantId } = await params;

  const ip = request.headers.get('x-forwarded-for') || 'anonymous';
  const rateLimitKey = `qr:${ip}`;

  const allowed = await checkRateLimit(rateLimitKey);
  if (!allowed) {
    return new Response('Too many requests', { status: 429 });
  }

  const plant = await prisma.plant.findUnique({
    where: { plantId },
    select: { id: true },
  });

  if (!plant) {
    notFound();
  }

  const url = new URL(request.url);
  const baseUrl = `${url.protocol}//${url.host}`;
  const plantUrl = `${baseUrl}/plants/${plantId}`;

  const qrCodeBuffer = await QRCode.toBuffer(plantUrl, {
    type: 'png',
    width: 512,
    margin: 2,
    errorCorrectionLevel: 'M',
  });

  return new Response(new Uint8Array(qrCodeBuffer), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400, immutable',
    },
  });
}
