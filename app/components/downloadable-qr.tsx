'use client'

import { useRef } from 'react'
import { toPng } from 'html-to-image'
import { QRCodeCanvas } from 'qrcode.react'

type Props = {
  plantUrl: string
  plantId: string
  verificationNumber?: string | null
  newSerialNumber?: string | null
}

export function DownloadableQR({ plantUrl, plantId, verificationNumber, newSerialNumber }: Props) {
  const ref = useRef<HTMLDivElement>(null)

  const downloadImage = async () => {
    if (!ref.current) return
    // pixelRatio 4 ensures the downloaded PNG is crisp regardless of display size
    const dataUrl = await toPng(ref.current, { pixelRatio: 4 })
    const link = document.createElement('a')
    link.download = `plant-${plantId}-qr.png`
    link.href = dataUrl
    link.click()
  }

  return (
    <div className="flex flex-col items-center">
      {/* Captured area — single canvas rendered at 256 px, scaled down via CSS */}
      <div
        ref={ref}
        className="flex flex-col items-center rounded-xl border-2 border-emerald-200 bg-white p-2 shadow-lg sm:p-3"
      >
        {/*
          Render once at high resolution (256 px) and let CSS shrink it.
          Canvas respects its intrinsic width/height ratio, so height:auto works.
          w-16 = 64 px on phones, w-24 = 96 px on sm, w-32 = 128 px on md+
        */}
        <div className="w-16 sm:w-24 md:w-32">
          <QRCodeCanvas
            value={plantUrl}
            size={256}
            marginSize={2}
            level="M"
            style={{ width: '100%', height: 'auto', display: 'block' }}
          />
        </div>

        <div className="mt-1 w-full space-y-0.5 text-[8px] leading-tight text-zinc-700 sm:mt-2 sm:text-[10px] md:text-xs">
          <p className="font-mono">V: {verificationNumber || 'N/A'}</p>
          <p className="font-mono">NS: {newSerialNumber || 'N/A'}</p>
        </div>
      </div>

      {/* Download button */}
      <button
        onClick={downloadImage}
        className="mt-1.5 inline-flex items-center gap-1 rounded-lg border border-emerald-600 bg-white px-2 py-1 text-[10px] font-medium text-emerald-600 hover:bg-emerald-50 sm:mt-2 sm:text-xs dark:border-emerald-700 dark:bg-zinc-900 dark:text-emerald-400 dark:hover:bg-zinc-800"
      >
        <svg className="h-2.5 w-2.5 sm:h-3 sm:w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
        </svg>
        Download QR
      </button>
    </div>
  )
}
