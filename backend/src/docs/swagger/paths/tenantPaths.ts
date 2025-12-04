/**
 * @swagger
 * tags:
 *   - name: Tenants
 *     description: Tenant management and user invitations
 */

/**
 * @swagger
 * /tenants/my:
 *   get:
 *     summary: Get all tenants for the authenticated user
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of user's tenants
 */

/**
 * @swagger
 * /tenants:
 *   post:
 *     summary: Create a new tenant
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name]
 *             properties:
 *               name:
 *                 type: string
 *     responses:
 *       201:
 *         description: Tenant created
 */

/**
 * @swagger
 * /tenants/invitations:
 *   post:
 *     summary: Invite a user to the tenant
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email]
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: Invitation sent
 */

/**
 * @swagger
 * /tenants/invitations:
 *   get:
 *     summary: Get all invitations for the current tenant
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of invitations
 */

/**
 * @swagger
 * /tenants/invitations/{id}/status:
 *   patch:
 *     summary: Update the status of an invitation
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Invitation ID
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [status]
 *             properties:
 *               status:
 *                 type: string
 *                 enum: [PENDING, ACCEPTED, REJECTED, EXPIRED, CANCELED]
 *     responses:
 *       200:
 *         description: Invitation status updated
 */

/**
 * @swagger
 * /tenants/invitations/{id}/resend:
 *   post:
 *     summary: Resend an invitation email
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Invitation ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Invitation resent
 */

/**
 * @swagger
 * /tenants/invitations/{id}:
 *   delete:
 *     summary: Delete an invitation
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: Invitation ID
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Invitation deleted
 */

/**
 * @swagger
 * /tenants/invitations/verify:
 *   post:
 *     security: []
 *     summary: Verify invitation by token
 *     tags: [Tenants]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Invitation verified
 *       400:
 *         description: Invalid or expired token
 */

/**
 * @swagger
 * /tenants/invitations/accept:
 *   post:
 *     summary: Accept an invitation
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [token]
 *             properties:
 *               token:
 *                 type: string
 *     responses:
 *       200:
 *         description: Invitation accepted
 */

/**
 * @swagger
 * /tenants/users:
 *   get:
 *     summary: Get all users in the current tenant
 *     tags: [Tenants]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of users in tenant
 */
