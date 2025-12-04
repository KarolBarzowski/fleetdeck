/**
 * @swagger
 * components:
 *   schemas:
 *     ReportType:
 *       type: string
 *       enum: [DAMAGE, TECHNICAL, ACCIDENT, SERVICE]
 *     ReportStatus:
 *       type: string
 *       enum: [OPEN, IN_PROGRESS, RESOLVED, REJECTED]
 *     Report:
 *       type: object
 *       required: [tenantId, vehicleId, createdBy, type, description, status]
 *       properties:
 *         id: { type: string }
 *         tenantId: { type: string }
 *         vehicleId: { type: string }
 *         createdBy: { type: string }
 *         type: { $ref: '#/components/schemas/ReportType' }
 *         description: { type: string }
 *         status: { $ref: '#/components/schemas/ReportStatus' }
 *         createdAt: { type: string, format: date-time }
 *         updatedAt: { type: string, format: date-time }
 *     ReportCreateRequest:
 *       type: object
 *       required: [vehicleId, type, description]
 *       properties:
 *         vehicleId: { type: string }
 *         type: { $ref: '#/components/schemas/ReportType' }
 *         description: { type: string }
 *     ReportStatusUpdateRequest:
 *       type: object
 *       required: [status]
 *       properties:
 *         status: { $ref: '#/components/schemas/ReportStatus' }
 */


