import express from "express";
import { apply, getApplicationDetails, getApply, updateApplicationStatus, upload } from "../controllers/applicationcontroller.js";

const router = express.Router();

/**
 * @swagger
 * /api/application/getApply:
 *   get:
 *     summary: Get all job applications
 *     tags: [Applications]
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: ["pending", "approved", "rejected"]
 *         description: Filter by application status
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: List of applications
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Application'
 */
router.get("/getApply", getApply);

/**
 * @swagger
 * /api/application/{id}:
 *   get:
 *     summary: Get application details
 *     tags: [Applications]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Application ID
 *     responses:
 *       200:
 *         description: Application details
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Application'
 *       404:
 *         description: Application not found
 */
router.get("/:id", getApplicationDetails);

/**
 * @swagger
 * /api/application/apply:
 *   post:
 *     summary: Submit a job application
 *     tags: [Applications]
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - phone
 *               - aspiration
 *               - cv
 *               - languageCertificate
 *               - skillCertificate
 *               - languageProof
 *               - skillProof
 *             properties:
 *               name:
 *                 type: string
 *                 description: Applicant name
 *               email:
 *                 type: string
 *                 format: email
 *               phone:
 *                 type: string
 *                 description: Contact phone number
 *               aspiration:
 *                 type: string
 *                 description: Desired position/aspiration
 *               cv:
 *                 type: string
 *                 format: binary
 *                 description: Curriculum Vitae file (PDF, Word, etc.)
 *               languageCertificate:
 *                 type: string
 *                 description: Language certificate name/details
 *               skillCertificate:
 *                 type: string
 *                 description: Skill certificate name/details
 *               languageProof:
 *                 type: string
 *                 format: binary
 *                 description: Language certificate proof document
 *               skillProof:
 *                 type: string
 *                 format: binary
 *                 description: Skill certificate proof document
 *     responses:
 *       201:
 *         description: Application submitted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Application'
 *       400:
 *         description: Bad request - missing required fields
 */
router.post("/apply", upload.fields([{ name: 'cv' }, { name: 'skillProof' }, { name: 'languageProof' }]), apply);

/**
 * @swagger
 * /api/application/applyStatus:
 *   post:
 *     summary: Update application status (HR/Admin only)
 *     tags: [Applications]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - applicationId
 *               - status
 *             properties:
 *               applicationId:
 *                 type: string
 *                 description: Application ID
 *               status:
 *                 type: string
 *                 enum: ["pending", "approved", "rejected"]
 *               comments:
 *                 type: string
 *                 description: Reason for approval/rejection
 *     responses:
 *       200:
 *         description: Application status updated
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 result:
 *                   $ref: '#/components/schemas/Application'
 *       400:
 *         description: Bad request
 */
router.post("/applyStatus", updateApplicationStatus);
export default router;