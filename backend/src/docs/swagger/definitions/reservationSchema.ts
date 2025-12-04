/**
 * @swagger
 * components:
 *   schemas:
 *     ReservationStatus:
 *       type: string
 *       enum:
 *         - PENDING
 *         - CONFIRMED
 *         - CANCELED
 *         - COMPLETED
 *
 *     Reservation:
 *       type: object
 *       required:
 *         - tenantId
 *         - vehicleId
 *         - userId
 *         - startDate
 *         - endDate
 *         - status
 *       properties:
 *         id:
 *           type: string
 *         tenantId:
 *           type: string
 *           format: uuid
 *         vehicleId:
 *           type: string
 *           format: uuid
 *         userId:
 *           type: string
 *           format: uuid
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         purpose:
 *           type: string
 *         status:
 *           $ref: '#/components/schemas/ReservationStatus'
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 *
 *     ReservationCreateRequest:
 *       type: object
 *       required:
 *         - vehicleId
 *         - startDate
 *         - endDate
 *       properties:
 *         vehicleId:
 *           type: string
 *         startDate:
 *           type: string
 *           format: date-time
 *         endDate:
 *           type: string
 *           format: date-time
 *         purpose:
 *           type: string
 */


