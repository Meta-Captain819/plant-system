import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { requireAuth, isAdmin } from '@/lib/rbac';
import Image from 'next/image';
import { ImageGallery } from '@/app/components/image-gallery';
import Link from 'next/link';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function PlantDetailPage({ params }: Props) {
  const user = await requireAuth();
  const { id } = await params;

  const plant = await prisma.plant.findUnique({
    where: { id },
    include: {
      site: { select: { name: true } },
      category: { select: { name: true } },
      createdBy: { select: { email: true } },
      media: {
        orderBy: { order: 'asc' },
      },
    },
  });

  if (!plant) {
    notFound();
  }

  const canEdit = isAdmin(user.role);

  return (
    <div className="relative min-h-screen bg-linear-to-br from-emerald-50 via-white to-teal-50 py-12 dark:from-zinc-950 dark:via-black dark:to-emerald-950">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* QR Code in Top Right Corner */}
        <div className="absolute right-4 top-4 rounded-xl border-2 border-emerald-200 bg-white p-3 shadow-lg dark:border-emerald-900 dark:bg-zinc-900 sm:right-8 sm:top-8">
          <div className="h-20 w-20 relative sm:h-32 sm:w-32">
            <Image src={`/api/plants/${plant.plantId}/qr`} alt={`QR code for ${plant.plantId}`} fill sizes="(max-width: 640px) 80px, 128px" className="object-contain" />
          </div>
          <div className="mt-2 space-y-0.5 text-[10px] leading-tight text-zinc-700 dark:text-zinc-300 sm:text-xs">
            <p className="font-mono">V: {plant.verificationNumber || 'N/A'}</p>
            <p className="font-mono">NS: {plant.newSerialNumber || 'N/A'}</p>
          </div>
        </div>

        {/* Header */}
        <div className="mb-8">
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
              Plant Registry
            </span>
            <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
              {plant.category.name}
            </span>
            {canEdit && (
              <span className="rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-600 dark:bg-blue-900 dark:text-blue-400">
                Admin View
              </span>
            )}
          </div>
          <h1 className="mb-2 font-mono text-5xl font-bold text-zinc-900 dark:text-zinc-50">
            {plant.plantId}
          </h1>
          <p className="text-2xl font-medium text-emerald-700 dark:text-emerald-400">
            {plant.species}
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            {canEdit && (
              <Link
                href={`/dashboard/plants/${plant.id}/edit`}
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 dark:bg-emerald-700 dark:hover:bg-emerald-600"
              >
                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Edit Plant
              </Link>
            )}
            <a
              href={`/api/plants/${plant.plantId}/qr`}
              download={`plant-${plant.plantId}-qr.png`}
              className="inline-flex items-center gap-2 rounded-lg border-2 border-emerald-600 bg-white px-4 py-2 text-sm font-medium text-emerald-600 hover:bg-emerald-50 dark:border-emerald-700 dark:bg-zinc-900 dark:text-emerald-400 dark:hover:bg-zinc-800"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              Download QR
            </a>
            <a
              href={`/api/plants/${plant.plantId}/pdf`}
              className="inline-flex items-center gap-2 rounded-lg border-2 border-emerald-600 bg-white px-4 py-2 text-sm font-medium text-emerald-600 hover:bg-emerald-50 dark:border-emerald-700 dark:bg-zinc-900 dark:text-emerald-400 dark:hover:bg-zinc-800"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              Download PDF
            </a>
            <Link
              href={`/plants/${plant.plantId}`}
              className="inline-flex items-center gap-2 rounded-lg border-2 border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              View Public Profile
            </Link>
          </div>
        </div>

        {/* Image Gallery */}
        {plant.media.length > 0 && (
          <div className="mb-8">
            <ImageGallery images={plant.media} species={plant.species} />
          </div>
        )}

        {/* Info Cards Grid */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Basic Information Card */}
          <div className="overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-emerald-100 bg-linear-to-r from-emerald-50 to-teal-50 px-6 py-4 dark:border-zinc-800 dark:from-emerald-950/50 dark:to-teal-950/50">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Basic Information
              </h2>
            </div>
            <div className="p-6">
              <div className="mb-4 border-2 border-emerald-200 rounded-lg p-4 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/30">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <dl>
                    <dt className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      Zone Number
                    </dt>
                    <dd className="mt-1 text-lg font-bold text-emerald-900 dark:text-emerald-300">
                      {plant.zoneNumber}
                    </dd>
                  </dl>
                  <dl>
                    <dt className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                      Pit Number
                    </dt>
                    <dd className="mt-1 text-lg font-bold text-emerald-900 dark:text-emerald-300">
                      {plant.pitNumber}
                    </dd>
                  </dl>
                </div>
              </div>
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Species
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.species}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Site
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.site.name}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Category
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.category.name}
                  </dd>
                </div>
                {plant.newSerialNumber && (
                  <div>
                    <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      New Serial Number
                    </dt>
                    <dd className="mt-1 font-mono text-zinc-900 dark:text-zinc-50">
                      {plant.newSerialNumber}
                    </dd>
                  </div>
                )}
                {plant.verificationNumber && (
                  <div>
                    <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Verification Number
                    </dt>
                    <dd className="mt-1 font-mono text-zinc-900 dark:text-zinc-50">
                      {plant.verificationNumber}
                    </dd>
                  </div>
                )}
                {plant.status && (
                  <div>
                    <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                      Status
                    </dt>
                    <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                      {plant.status}
                    </dd>
                  </div>
                )}
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    GPS Coordinates
                  </dt>
                  <dd className="mt-1 font-mono text-sm text-zinc-900 dark:text-zinc-50">
                    {plant.gps || 'Not provided'}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Created By
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900 dark:text-zinc-50">
                    {plant.createdBy.email}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Created On
                  </dt>
                  <dd className="mt-1 text-sm text-zinc-900 dark:text-zinc-50">
                    {new Date(plant.createdAt).toLocaleDateString()}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Measurements Card */}
          <div className="overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-emerald-100 bg-linear-to-r from-emerald-50 to-teal-50 px-6 py-4 dark:border-zinc-800 dark:from-emerald-950/50 dark:to-teal-950/50">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Measurements
              </h2>
            </div>
            <div className="p-6">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Total Height
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.totalHeight}m
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Clear Trunk Height
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.clearTrunkHeight}m
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Trunk Diameter
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.trunkDiameter}cm
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Canopy Diameter
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.canopyDiameter}m
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Health Assessment Card */}
          <div className="overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-emerald-100 bg-linear-to-r from-emerald-50 to-teal-50 px-6 py-4 dark:border-zinc-800 dark:from-emerald-950/50 dark:to-teal-950/50">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Health Assessment
              </h2>
            </div>
            <div className="p-6">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Health Score
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.healthScore}/5
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Vigor
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.vigor}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Crown Condition
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.crownCondition}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Pest/Disease
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.pestDisease}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Mechanical Damage
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.mechanicalDamage}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Water Stress
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.waterStress}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Soil Condition
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.soilCondition}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Risk Assessment Card */}
          <div className="overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
            <div className="border-b border-emerald-100 bg-linear-to-r from-emerald-50 to-teal-50 px-6 py-4 dark:border-zinc-800 dark:from-emerald-950/50 dark:to-teal-950/50">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Risk Assessment
              </h2>
            </div>
            <div className="p-6">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Risk Rating
                  </dt>
                  <dd className="mt-1">
                    <span
                      className={`inline-flex rounded-full px-2 py-1 text-xs font-semibold ${
                        plant.riskRating === 'Low'
                          ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                          : plant.riskRating === 'Medium'
                          ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                          : plant.riskRating === 'High'
                          ? 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400'
                          : 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                      }`}
                    >
                      {plant.riskRating}
                    </span>
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Immediate Action Required
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.immediateAction ? 'Yes' : 'No'}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Hazards
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.hazards}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Targets
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.targets}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Recommended Actions
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {plant.recommendedActions}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          {/* Inspection Schedule Card */}
          <div className="overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900 lg:col-span-2">
            <div className="border-b border-emerald-100 bg-linear-to-r from-emerald-50 to-teal-50 px-6 py-4 dark:border-zinc-800 dark:from-emerald-950/50 dark:to-teal-950/50">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                Inspection Schedule
              </h2>
            </div>
            <div className="p-6">
              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Last Inspection
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {new Date(plant.lastInspection).toLocaleDateString()}
                  </dd>
                </div>
                <div>
                  <dt className="text-sm font-medium text-zinc-500 dark:text-zinc-400">
                    Next Inspection Due
                  </dt>
                  <dd className="mt-1 text-zinc-900 dark:text-zinc-50">
                    {new Date(plant.nextInspectionDue).toLocaleDateString()}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
