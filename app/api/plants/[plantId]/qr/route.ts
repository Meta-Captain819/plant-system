import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import QRCode from 'qrcode';
import { checkRateLimit } from '@/lib/ratelimit';
import sharp from 'sharp';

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
    select: { id: true, verificationNumber: true, newSerialNumber: true },
  });

  if (!plant) {
    notFound();
  }

  const url = new URL(request.url);
  const baseUrl = `${url.protocol}//${url.host}`;
  const plantUrl = `${baseUrl}/plants/${plantId}`;
  const verificationNumber = plant.verificationNumber || 'N/A';
  const newSerialNumber = plant.newSerialNumber || 'N/A';
  const escapedVerificationNumber = verificationNumber
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
  const escapedNewSerialNumber = newSerialNumber
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');

  const qrSize = 512;
  const footerHeight = 92;

  const qrCodeBuffer = await QRCode.toBuffer(plantUrl, {
    type: 'png',
    width: qrSize,
    margin: 2,
    errorCorrectionLevel: 'M',
  });

  const footerSvg = `
    <svg width="${qrSize}" height="${footerHeight}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="white" />
      <text x="20" y="36" fill="#18181b" font-size="26" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace">V: ${escapedVerificationNumber}</text>
      <text x="20" y="72" fill="#18181b" font-size="26" font-family="ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, Liberation Mono, Courier New, monospace">NS: ${escapedNewSerialNumber}</text>
    </svg>
  `;

  const composedBuffer = await sharp({
    create: {
      width: qrSize,
      height: qrSize + footerHeight,
      channels: 4,
      background: '#ffffff',
    },
  })
    .composite([
      { input: qrCodeBuffer, left: 0, top: 0 },
      { input: Buffer.from(footerSvg), left: 0, top: qrSize },
    ])
    .png()
    .toBuffer();

  return new Response(new Uint8Array(composedBuffer), {
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=86400, immutable',
    },
  });
}
