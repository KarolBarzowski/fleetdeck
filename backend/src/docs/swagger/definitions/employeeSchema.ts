/**
 * @swagger
 * components:
 *   schemas:
 *     Email:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         value:
 *           type: string
 *           format: email
 *           example: user@example.com
 *
 *     PhoneNumber:
 *       type: object
 *       properties:
 *         name:
 *           type: string
 *         value:
 *           type: string
 *           example: "+48123456789"
 *
 *     Employee:
 *       type: object
 *       required:
 *         - userId
 *         - tenantId
 *         - firstName
 *         - lastName
 *       properties:
 *         id:
 *           type: string
 *         userId:
 *           type: string
 *           format: uuid
 *         tenantId:
 *           type: string
 *           format: uuid
 *         firstName:
 *           type: string
 *         lastName:
 *           type: string
 *         emails:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Email'
 *         phoneNumbers:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/PhoneNumber'
 *         roles:
 *           type: array
 *           items:
 *             type: string
 *             enum: [OWNER, ADMIN, USER]
 */
