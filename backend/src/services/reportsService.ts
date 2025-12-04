import { PutObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import sharp from 'sharp';
import { Report, IReport, ReportStatus, IPhoto } from '../models/Report';
import { s3, S3_BUCKET, s3PublicUrl } from '../configs/s3';
import { Types } from 'mongoose';

const EXT_BY_MIME: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function getExt(file: Express.Multer.File): string {
  const split = file.originalname.split('.');
  const fromName = split.length > 0 ? split[split.length - 1].toLowerCase() : '';
  if (fromName && Object.values(EXT_BY_MIME).includes(fromName)) return fromName;
  const fromMime = EXT_BY_MIME[file.mimetype];
  return fromMime || 'jpg';
}

async function uploadOneToS3(buffer: Buffer, contentType: string, key: string): Promise<string> {
  await s3.send(
    new PutObjectCommand({
      Bucket: S3_BUCKET,
      Key: key,
      Body: buffer,
      ContentType: contentType,
    })
  );
  return s3PublicUrl(key);
}

export async function uploadReportPhotosToS3(
  files: Express.Multer.File[],
  tenantPrefix: string
): Promise<IPhoto[]> {
  const out: IPhoto[] = [];
  let order = 0;

  for (const f of files) {
    const id = randomUUID();
    const ext = getExt(f);
    const base = `${tenantPrefix}/reports/${id}`;

    const key = `${base}.${ext}`;
    const url = await uploadOneToS3(f.buffer, f.mimetype, key);

    const thumbKey = `${base}_thumb.webp`;
    const thumbBuffer = await sharp(f.buffer)
      .resize({ width: 800 })
      .webp({ quality: 82 })
      .toBuffer();
    const thumbUrl = await uploadOneToS3(thumbBuffer, 'image/webp', thumbKey);

    out.push({ id, key, url, thumbKey, thumbUrl, order: order++ });
  }
  return out;
}

const createReport = async (
  tenantId: string,
  userId: string,
  data: Partial<IReport>,
  files?: Express.Multer.File[]
): Promise<IReport> => {
  if (!data.vehicleId || !data.type || !data.description) {
    throw new Error('vehicleId, type and description are required');
  }

  let photos: IPhoto[] = [];
  if (files && files.length > 0) {
    const tenantPrefix = `tenants/${tenantId}`;
    photos = await uploadReportPhotosToS3(files, tenantPrefix);
  }

  const doc = await Report.create({
    tenantId: new Types.ObjectId(tenantId),
    createdBy: new Types.ObjectId(userId),
    vehicleId: new Types.ObjectId(String(data.vehicleId)),
    type: data.type,
    description: data.description,
    photos,
  } as any);
  return doc;
};

const listReports = async (tenantId: string, query?: { status?: ReportStatus; vehicleId?: string }) => {
  const find: any = { tenantId };
  if (query?.status) find.status = query.status;
  if (query?.vehicleId) find.vehicleId = new Types.ObjectId(query.vehicleId);
  return Report.find(find).sort({ createdAt: -1 }).populate('vehicleId').populate('createdBy', 'firstName lastName');
};

const getReportById = async (tenantId: string, id: string) => {
  return Report.findOne({ _id: id, tenantId }).populate('vehicleId').populate('createdBy', 'firstName lastName');
};

const updateReportStatus = async (
  tenantId: string,
  id: string,
  status: ReportStatus
) => {
  return Report.findOneAndUpdate({ _id: id, tenantId }, { $set: { status } }, { new: true })
    .populate('vehicleId')
    .populate('createdBy', 'firstName lastName');
};

export const reportsService = {
  createReport,
  listReports,
  getReportById,
  updateReportStatus,
};


