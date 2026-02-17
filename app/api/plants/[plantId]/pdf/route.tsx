import { notFound } from 'next/navigation';
import { prisma } from '@/lib/prisma';
import { Document, Page, Text, View, StyleSheet, pdf, Image } from '@react-pdf/renderer';
import { checkRateLimit } from '@/lib/ratelimit';

export const revalidate = 86400;

type Props = {
  params: Promise<{ plantId: string }>;
};

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 11,
    fontFamily: 'Helvetica',
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  plantId: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Courier',
  },
  section: {
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#111',
  },
  row: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  label: {
    width: 140,
    fontWeight: 'bold',
    color: '#555',
  },
  value: {
    flex: 1,
    color: '#000',
  },
  qrSection: {
    marginTop: 20,
    alignItems: 'center',
  },
  qrImage: {
    width: 150,
    height: 150,
  },
  footer: {
    marginTop: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#ddd',
    fontSize: 9,
    color: '#666',
  },
});

export async function GET(
  request: Request,
  { params }: Props
) {
  const { plantId } = await params;

  const ip = request.headers.get('x-forwarded-for') || 'anonymous';
  const rateLimitKey = `pdf:${ip}`;

  const allowed = await checkRateLimit(rateLimitKey);
  if (!allowed) {
    return new Response('Too many requests', { status: 429 });
  }

  const plant = await prisma.plant.findUnique({
    where: { plantId },
    include: {
      site: { select: { name: true } },
      category: { select: { name: true } },
      media: {
        orderBy: { order: 'asc' },
        take: 1,
      },
    },
  });

  if (!plant) {
    notFound();
  }

  const url = new URL(request.url);
  const baseUrl = `${url.protocol}//${url.host}`;
  const qrUrl = `${baseUrl}/api/plants/${plantId}/qr`;

  const MyDocument = (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.title}>{plant.species}</Text>
          <Text style={styles.plantId}>Plant ID: {plant.plantId}</Text>
          <View style={{ 
            marginTop: 12, 
            padding: 12, 
            backgroundColor: '#d1fae5',
            borderRadius: 8,
            borderWidth: 2,
            borderColor: '#10b981',
            flexDirection: 'row',
            justifyContent: 'space-around'
          }}>
            <View>
              <Text style={{ fontSize: 11, color: '#059669', fontWeight: 'bold' }}>Zone Number</Text>
              <Text style={{ fontSize: 16, color: '#047857', fontWeight: 'bold', marginTop: 4 }}>{plant.zoneNumber}</Text>
            </View>
            <View>
              <Text style={{ fontSize: 11, color: '#059669', fontWeight: 'bold' }}>Pit Number</Text>
              <Text style={{ fontSize: 16, color: '#047857', fontWeight: 'bold', marginTop: 4 }}>{plant.pitNumber}</Text>
            </View>
          </View>
        </View>

        {plant.media[0] && (
          <View style={styles.section}>
            <Image
              style={{ width: '100%', maxHeight: 300, objectFit: 'contain' }}
              src={plant.media[0].cloudinaryUrl}
            />
            {plant.media[0].caption && (
              <Text style={{ fontSize: 10, color: '#666', marginTop: 8, textAlign: 'center' }}>
                {plant.media[0].caption}
              </Text>
            )}
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Basic Information</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Species:</Text>
            <Text style={styles.value}>{plant.species}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Site:</Text>
            <Text style={styles.value}>{plant.site.name}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Category:</Text>
            <Text style={styles.value}>{plant.category.name}</Text>
          </View>
          {plant.newSerialNumber && (
            <View style={styles.row}>
              <Text style={styles.label}>New Serial Number:</Text>
              <Text style={styles.value}>{plant.newSerialNumber}</Text>
            </View>
          )}
          {plant.verificationNumber && (
            <View style={styles.row}>
              <Text style={styles.label}>Verification Number:</Text>
              <Text style={styles.value}>{plant.verificationNumber}</Text>
            </View>
          )}
          {plant.status && (
            <View style={styles.row}>
              <Text style={styles.label}>Status:</Text>
              <Text style={styles.value}>{plant.status}</Text>
            </View>
          )}
          <View style={styles.row}>
            <Text style={styles.label}>GPS Coordinates:</Text>
            <Text style={styles.value}>
              {plant.gps || 'Not provided'}
            </Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Measurements</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Total Height:</Text>
            <Text style={styles.value}>{plant.totalHeight}m</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Clear Trunk Height:</Text>
            <Text style={styles.value}>{plant.clearTrunkHeight}m</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Trunk Diameter:</Text>
            <Text style={styles.value}>{plant.trunkDiameter}cm</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Canopy Diameter:</Text>
            <Text style={styles.value}>{plant.canopyDiameter}m</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Health Assessment</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Health Score:</Text>
            <Text style={styles.value}>{plant.healthScore}/5</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Vigor:</Text>
            <Text style={styles.value}>{plant.vigor}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Crown Condition:</Text>
            <Text style={styles.value}>{plant.crownCondition}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Pest/Disease:</Text>
            <Text style={styles.value}>{plant.pestDisease}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Mechanical Damage:</Text>
            <Text style={styles.value}>{plant.mechanicalDamage}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Water Stress:</Text>
            <Text style={styles.value}>{plant.waterStress}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Soil Condition:</Text>
            <Text style={styles.value}>{plant.soilCondition}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Risk Assessment</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Risk Rating:</Text>
            <Text style={styles.value}>{plant.riskRating}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Immediate Action:</Text>
            <Text style={styles.value}>{plant.immediateAction ? 'Yes' : 'No'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Hazards:</Text>
            <Text style={styles.value}>{plant.hazards}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Targets:</Text>
            <Text style={styles.value}>{plant.targets}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Recommended Actions:</Text>
            <Text style={styles.value}>{plant.recommendedActions}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Inspection Schedule</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Last Inspection:</Text>
            <Text style={styles.value}>
              {new Date(plant.lastInspection).toLocaleDateString()}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Next Inspection Due:</Text>
            <Text style={styles.value}>
              {new Date(plant.nextInspectionDue).toLocaleDateString()}
            </Text>
          </View>
        </View>

        <View style={styles.qrSection}>
          <Text style={styles.sectionTitle}>Scan for Online Profile</Text>
          <Image style={styles.qrImage} src={qrUrl} />
        </View>

        <View style={styles.footer}>
          <Text>Generated on {new Date().toLocaleDateString()}</Text>
          <Text>Plant Registration Platform</Text>
        </View>
      </Page>
    </Document>
  );

  const pdfStream = await pdf(MyDocument).toBlob();
  const pdfBuffer = await pdfStream.arrayBuffer();

  return new Response(pdfBuffer, {
    headers: {
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="plant-${plantId}.pdf"`,
      'Cache-Control': 'public, max-age=86400',
    },
  });
}
