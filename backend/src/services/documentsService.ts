import { randomUUID } from 'crypto';
import { PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { s3, S3_BUCKET, s3PublicUrl } from '../configs/s3';
import Document, { IDocument, DocumentCategory, DocumentEntityType } from '../models/Document';

interface IDocumentFile {
  id: string;
  key: string;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: Date;
}

function getFileExtension(mimeType: string, originalName: string): string {
  const EXT_BY_MIME: Record<string, string> = {
    'application/pdf': 'pdf',
    'application/msword': 'doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
    'application/vnd.ms-excel': 'xls',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': 'xlsx',
    'image/jpeg': 'jpg',
    'image/png': 'png',
    'image/webp': 'webp',
    'text/plain': 'txt',
    'text/csv': 'csv',
  };

  const fromMime = EXT_BY_MIME[mimeType];
  if (fromMime) return fromMime;

  const fromName = originalName.split('.').pop()?.toLowerCase();
  return fromName || 'bin';
}

async function uploadDocumentToS3(
  buffer: Buffer,
  contentType: string,
  key: string
): Promise<string> {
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

export async function uploadDocumentFile(
  file: Express.Multer.File,
  tenantPrefix: string
): Promise<IDocumentFile> {
  const id = randomUUID();
  const ext = getFileExtension(file.mimetype, file.originalname);
  const base = `${tenantPrefix}/documents/${id}`;
  const key = `${base}.${ext}`;

  const url = await uploadDocumentToS3(file.buffer, file.mimetype, key);

  return {
    id,
    key,
    url,
    fileName: file.originalname,
    fileSize: file.size,
    mimeType: file.mimetype,
    uploadedAt: new Date(),
  };
}

export async function deleteDocumentFromS3(key: string): Promise<void> {
  try {
    await s3.send(
      new DeleteObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
      })
    );
  } catch (error) {
    console.error('Error deleting document from S3:', error);
  }
}

interface CreateDocumentData {
  entityType: DocumentEntityType;
  entityId: string;
  category: DocumentCategory;
  title: string;
  description?: string;
  documentDate?: Date;
  expirationDate?: Date;
  tags?: string[];
}

export const documentsService = {
  async getAll(
    tenantId: string,
    queryParams: {
      entityType?: DocumentEntityType;
      entityId?: string;
      category?: DocumentCategory;
      isArchived?: boolean;
      page?: string;
      limit?: string;
    }
  ) {
    const {
      entityType,
      entityId,
      category,
      isArchived,
      page = '1',
      limit = '50',
    } = queryParams;

    const filter: any = { tenantId };
    if (entityType) filter.entityType = entityType;
    if (entityId) filter.entityId = entityId;
    if (category) filter.category = category;
    if (isArchived !== undefined) filter.isArchived = isArchived;

    const pageNum = parseInt(page);
    const limitNum = parseInt(limit);
    const skip = (pageNum - 1) * limitNum;

    const documents = await Document.find(filter)
      .populate('uploadedBy', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limitNum)
      .lean();

    const total = await Document.countDocuments(filter);

    return {
      data: documents,
      pagination: {
        current: pageNum,
        total: Math.ceil(total / limitNum),
        count: documents.length,
        totalCount: total,
      },
    };
  },

  async getById(id: string, tenantId: string) {
    const document = await Document.findOne({ _id: id, tenantId })
      .populate('uploadedBy', 'firstName lastName email')
      .lean();
    return document;
  },

  async create(
    data: CreateDocumentData,
    file: Express.Multer.File,
    tenantId: string,
    userId: string
  ) {
    const tenantPrefix = `tenants/${tenantId}`;
    const documentFile = await uploadDocumentFile(file, tenantPrefix);

    const document = new Document({
      ...data,
      tenantId,
      file: documentFile,
      uploadedBy: userId,
      isArchived: false,
    });

    return await document.save();
  },

  async update(id: string, data: Partial<CreateDocumentData>, tenantId: string) {
    const updated = await Document.findOneAndUpdate(
      { _id: id, tenantId },
      { $set: data },
      { new: true }
    )
      .populate('uploadedBy', 'firstName lastName email')
      .lean();

    return updated;
  },

  async delete(id: string, tenantId: string) {
    const document = await Document.findOne({ _id: id, tenantId });
    if (!document) {
      throw new Error('Document not found');
    }

    await deleteDocumentFromS3(document.file.key);

    await Document.findByIdAndDelete(id);

    return true;
  },

  async archive(id: string, tenantId: string, isArchived: boolean) {
    const updated = await Document.findOneAndUpdate(
      { _id: id, tenantId },
      { $set: { isArchived } },
      { new: true }
    )
      .populate('uploadedBy', 'firstName lastName email')
      .lean();

    return updated;
  },

  async getExpiringSoon(tenantId: string, days: number = 30) {
    const date = new Date();
    date.setDate(date.getDate() + days);

    const documents = await Document.find({
      tenantId,
      isArchived: false,
      expirationDate: {
        $gte: new Date(),
        $lte: date,
      },
    })
      .populate('uploadedBy', 'firstName lastName email')
      .sort({ expirationDate: 1 })
      .lean();

    return documents;
  },
};

