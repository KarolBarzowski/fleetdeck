/**
 * @swagger
 * components:
 *   schemas:
 *     Tenant:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Tenant ID
 *         name:
 *           type: string
 *           description: Tenant name
 *         ownerId:
 *           type: string
 *           description: Owner user ID
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     Invitation:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: Invitation ID
 *         tenantId:
 *           type: string
 *           description: Tenant ID
 *         email:
 *           type: string
 *           description: Email address invited
 *         invitedAt:
 *           type: string
 *           format: date-time
 *           description: Date the invitation was sent
 *         invitedBy:
 *           type: string
 *           description: User ID of who invited
 *         status:
 *           type: string
 *           enum:
 *             - PENDING
 *             - ACCEPTED
 *             - REJECTED
 *             - EXPIRED
 *             - CANCELED
 *           description: Current status of the invitation
 *         token:
 *           type: string
 *           description: Unique invitation token
 *         resolvedAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Date invitation was accepted or rejected
 *         expiresAt:
 *           type: string
 *           format: date-time
 *           nullable: true
 *           description: Expiration date of the invitation
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     TenantCreateRequest:
 *       type: object
 *       required:
 *         - name
 *       properties:
 *         name:
 *           type: string
 *
 *     InvitationCreateRequest:
 *       type: object
 *       required:
 *         - email
 *       properties:
 *         email:
 *           type: string
 *
 *     InvitationStatusUpdateRequest:
 *       type: object
 *       required:
 *         - status
 *       properties:
 *         status:
 *           type: string
 *           enum:
 *             - PENDING
 *             - ACCEPTED
 *             - REJECTED
 *             - EXPIRED
 *             - CANCELED
 *
 *     InvitationVerifyRequest:
 *       type: object
 *       required:
 *         - token
 *       properties:
 *         token:
 *           type: string
 *
 *     InvitationAcceptRequest:
 *       type: object
 *       required:
 *         - token
 *       properties:
 *         token:
 *           type: string
 */
