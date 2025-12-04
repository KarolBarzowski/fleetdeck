import { Schema, model, Document as MongooseDocument, Types } from 'mongoose';

export enum DocumentCategory {
  INVOICE = 'INVOICE',
  SERVICE_RECORD = 'SERVICE_RECORD',
  REPAIR_DOCUMENTATION = 'REPAIR_DOCUMENTATION',
  INSURANCE_POLICY = 'INSURANCE_POLICY',
  REGISTRATION = 'REGISTRATION',
  TECHNICAL_INSPECTION = 'TECHNICAL_INSPECTION',
  LEASING_CONTRACT = 'LEASING_CONTRACT',
  PURCHASE_RECEIPT = 'PURCHASE_RECEIPT',
  OTHER = 'OTHER',
}

export enum DocumentEntityType {
  VEHICLE = 'VEHICLE',
  REPAIR = 'REPAIR',
  INSURANCE = 'INSURANCE',
  MAINTENANCE = 'MAINTENANCE',
}

export interface IDocumentFile {
  id: string;
  key: string;
  url: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadedAt: Date;
}

export interface IDocument extends MongooseDocument {
  tenantId: string | Types.ObjectId;
  entityType: DocumentEntityType;
  entityId: Types.ObjectId;
  category: DocumentCategory;
  title: string;
  description?: string;
  documentDate?: Date;
  expirationDate?: Date;
  file: IDocumentFile;
  uploadedBy: Types.ObjectId;
  tags?: string[];
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const documentFileSchema = new Schema<IDocumentFile>(
  {
    id: { type: String, required: true },
    key: { type: String, required: true },
    url: { type: String, required: true },
    fileName: { type: String, required: true },
    fileSize: { type: Number, required: true },
    mimeType: { type: String, required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const documentSchema = new Schema<IDocument>(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: 'Tenant', required: true },
    entityType: {
      type: String,
      enum: Object.values(DocumentEntityType),
      required: true,
    },
    entityId: { type: Schema.Types.ObjectId, required: true, index: true },
    category: {
      type: String,
      enum: Object.values(DocumentCategory),
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String },
    documentDate: { type: Date },
    expirationDate: { type: Date },
    file: { type: documentFileSchema, required: true },
    uploadedBy: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    tags: [{ type: String }],
    isArchived: { type: Boolean, default: false, index: true },
  },
  {
    timestamps: true,
    toJSON: { transform: (_, ret) => ({ ...ret, id: ret._id }) },
  }
);

documentSchema.index({ tenantId: 1, entityType: 1, entityId: 1 });
documentSchema.index({ tenantId: 1, category: 1 });
documentSchema.index({ tenantId: 1, isArchived: 1, createdAt: -1 });
documentSchema.index({ tenantId: 1, expirationDate: 1 });

const Document = model<IDocument>('Document', documentSchema);

export default Document;

