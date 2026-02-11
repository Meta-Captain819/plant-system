import 'server-only';
import ExcelJS from 'exceljs';

export interface PlantExportRow {
  plantId: string;
  species: string;
  siteName: string;
  categoryName: string;
  zoneNumber: string;
  pitNumber: string;
  newSerialNumber: string | null;
  oldSerialNumber: string | null;
  gps: string | null;
  totalHeight: number;
  clearTrunkHeight: number;
  trunkDiameter: number;
  canopyDiameter: number;
  healthScore: number;
  vigor: string;
  crownCondition: string;
  pestDisease: string;
  mechanicalDamage: string;
  waterStress: string;
  soilCondition: string;
  riskRating: string;
  hazards: string;
  targets: string;
  immediateAction: boolean;
  recommendedActions: string;
  lastInspection: Date;
  nextInspectionDue: Date;
}

interface ColumnDef {
  header: string;
  key: keyof PlantExportRow;
  width: number;
  style?: Partial<ExcelJS.Column['style']>;
}

const COLUMNS: ColumnDef[] = [
  { header: 'Plant ID', key: 'plantId', width: 16 },
  { header: 'Species', key: 'species', width: 24 },
  { header: 'Site', key: 'siteName', width: 22 },
  { header: 'Category', key: 'categoryName', width: 20 },
  { header: 'Zone Number', key: 'zoneNumber', width: 14 },
  { header: 'Pit Number', key: 'pitNumber', width: 14 },
  { header: 'New Serial #', key: 'newSerialNumber', width: 18 },
  { header: 'Old Serial #', key: 'oldSerialNumber', width: 18 },
  { header: 'GPS', key: 'gps', width: 22 },
  { header: 'Total Height (m)', key: 'totalHeight', width: 16 },
  { header: 'Trunk Height (m)', key: 'clearTrunkHeight', width: 16 },
  { header: 'Trunk Diameter (m)', key: 'trunkDiameter', width: 18 },
  { header: 'Canopy Diameter (m)', key: 'canopyDiameter', width: 18 },
  { header: 'Health Score', key: 'healthScore', width: 14 },
  { header: 'Vigor', key: 'vigor', width: 14 },
  { header: 'Crown Condition', key: 'crownCondition', width: 18 },
  { header: 'Pest / Disease', key: 'pestDisease', width: 18 },
  { header: 'Mechanical Damage', key: 'mechanicalDamage', width: 18 },
  { header: 'Water Stress', key: 'waterStress', width: 16 },
  { header: 'Soil Condition', key: 'soilCondition', width: 16 },
  { header: 'Risk Rating', key: 'riskRating', width: 14 },
  { header: 'Hazards', key: 'hazards', width: 20 },
  { header: 'Targets', key: 'targets', width: 20 },
  { header: 'Immediate Action', key: 'immediateAction', width: 16 },
  { header: 'Recommended Actions', key: 'recommendedActions', width: 30 },
  { header: 'Last Inspection', key: 'lastInspection', width: 18, style: { numFmt: 'yyyy-mm-dd' } },
  { header: 'Next Inspection', key: 'nextInspectionDue', width: 18, style: { numFmt: 'yyyy-mm-dd' } },
];

const HEADER_FILL: ExcelJS.Fill = {
  type: 'pattern',
  pattern: 'solid',
  fgColor: { argb: 'FF059669' },
};

const HEADER_FONT: Partial<ExcelJS.Font> = {
  bold: true,
  color: { argb: 'FFFFFFFF' },
  size: 11,
};

const HEADER_BORDER: Partial<ExcelJS.Borders> = {
  bottom: { style: 'thin', color: { argb: 'FF047857' } },
};

export async function buildPlantExcelBuffer(
  rows: PlantExportRow[],
): Promise<Buffer> {
  if (!Array.isArray(rows)) {
    throw new Error('Invalid input: rows must be an array');
  }

  if (rows.length === 0) {
    console.warn('[excel] Attempted to build Excel with 0 rows');
  }

  try {
    const startTime = Date.now();
    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Plant System';
    workbook.created = new Date();

    const sheet = workbook.addWorksheet('Plants', {
      views: [{ state: 'frozen', ySplit: 1 }],
    });

    sheet.columns = COLUMNS.map((col) => ({
      header: col.header,
      key: col.key,
      width: col.width,
      style: col.style ?? {},
    }));

    const headerRow = sheet.getRow(1);
    headerRow.eachCell((cell) => {
      cell.fill = HEADER_FILL;
      cell.font = HEADER_FONT;
      cell.border = HEADER_BORDER;
      cell.alignment = { vertical: 'middle', horizontal: 'center' };
    });
    headerRow.height = 24;

    for (const row of rows) {
      sheet.addRow({
        ...row,
        immediateAction: row.immediateAction ? 'Yes' : 'No',
      });
    }

    const buffer = await workbook.xlsx.writeBuffer();
    const duration = Date.now() - startTime;

    console.log(
      `[excel] Generated workbook: ${rows.length} rows, ${(buffer.byteLength / 1024).toFixed(2)} KB (${duration}ms)`,
    );

    return Buffer.from(buffer);
  } catch (error) {
    console.error('[excel] Failed to build Excel workbook:', error);
    throw new Error('Failed to generate Excel file');
  }
}
