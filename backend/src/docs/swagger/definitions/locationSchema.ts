/**
 * @swagger
 * components:
 *   schemas:
 *     Location:
 *       type: object
 *       required:
 *         - tenantId
 *         - name
 *       properties:
 *         id:
 *           type: string
 *         tenantId:
 *           type: string
 *           format: uuid
 *         name:
 *           type: string
 *         address:
 *           type: string
 *         city:
 *           type: string
 *         postalCode:
 *           type: string
 *         country:
 *           type: string
 *           default: PL
 *       example:
 *         id: "6651bc2ff2b4a4d68a4e799e"
 *         tenantId: "6651a59b18c3f344eb2f5530"
 *         name: "Warsaw HQ"
 *         address: "Nowogrodzka 12"
 *         city: "Warsaw"
 *         postalCode: "00-511"
 *         country: "PL"
 */
