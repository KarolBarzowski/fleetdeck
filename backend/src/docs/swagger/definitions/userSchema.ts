/**
 * @swagger
 * components:
 *   schemas:
 *     User:
 *       type: object
 *       required:
 *         - email
 *         - firstName
 *         - lastName
 *       properties:
 *         id:
 *           type: string
 *         email:
 *           type: string
 *           format: email
 *           example: user@example.com
 *         password:
 *           type: string
 *           format: password
 *           writeOnly: true
 *         firstName:
 *           type: string
 *           example: John
 *         lastName:
 *           type: string
 *           example: Doe
 *         tenantId:
 *           type: string
 *           nullable: true
 *           example: "660a7cb98fcb560fdd7bfa1c"
 *         microsoftId:
 *           type: string
 *           example: "abc-123-def-456"
 */
