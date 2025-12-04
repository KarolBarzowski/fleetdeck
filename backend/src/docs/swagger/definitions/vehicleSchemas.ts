/**
 * @swagger
 * components:
 *   schemas:
 *     Vehicle:
 *       type: object
 *       required:
 *         - tenantId
 *         - status
 *         - type
 *         - vin
 *         - make
 *         - vehicleModel
 *         - year
 *         - seatingCapacity
 *         - licensePlate
 *         - ownershipType
 *         - usageType
 *       properties:
 *         id:
 *           type: string
 *         tenantId:
 *           type: string
 *           format: uuid
 *         status:
 *           $ref: '#/components/schemas/VehicleStatus'
 *         type:
 *           $ref: '#/components/schemas/VehicleType'
 *         vin:
 *           type: string
 *           minLength: 17
 *           maxLength: 17
 *         make:
 *           type: string
 *         vehicleModel:
 *           type: string
 *         year:
 *           type: number
 *         fuelType:
 *           $ref: '#/components/schemas/FuelType'
 *         euroEmissionStandard:
 *           $ref: '#/components/schemas/EuroEmissionStandard'
 *         transmission:
 *           $ref: '#/components/schemas/TransmissionType'
 *         seatingCapacity:
 *           type: number
 *         licensePlate:
 *           type: string
 *         mileage:
 *           type: number
 *         locationId:
 *           type: string
 *         assignedDriverId:
 *           type: string
 *         departmentId:
 *           type: string
 *         ownershipType:
 *           $ref: '#/components/schemas/VehicleOwnershipType'
 *         usageType:
 *           $ref: '#/components/schemas/UsageType'
 *         financingDetails:
 *           type: object
 *         insuranceDetails:
 *           type: object
 *         maintenanceRecords:
 *           type: array
 *           items:
 *             type: object
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     VehicleType:
 *       type: string
 *       enum: [passenger, truck, motorcycle, van, bus, trailer, other]
 *     VehicleStatus:
 *       type: string
 *       enum: [active, inactive, maintenance, decommissioned]
 *     FuelType:
 *       type: string
 *       enum: [petrol, diesel, electric, hybrid, pluginHybrid, lpg, cng, hydrogen, other]
 *     EuroEmissionStandard:
 *       type: string
 *       enum: [euro1, euro2, euro3, euro4, euro5, euro6, euro6d, other]
 *     TransmissionType:
 *       type: string
 *       enum: [manual, automatic, other]
 *     VehicleOwnershipType:
 *       type: string
 *       enum: [lease, long_term_rental, cash_purchase, loan, private_use, other]
 *     UsageType:
 *       type: string
 *       enum: [shared, assigned, private]
 */
