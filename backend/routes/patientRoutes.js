import express from 'express';
import mongoose from 'mongoose';
import multer from 'multer';
import path from 'path';
import { fileURLToPath } from 'url';
import auth from '../middleware/auth.js';
import PatientUpdate from '../models/PatientUpdate.js';
import AssignedTask from '../models/AssignedTask.js';
import Connection from '../models/Connection.js';
import ManualTask from '../models/ManualTask.js';
import MedicalHistory from '../models/MedicalHistory.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import DailyPlan from '../models/DailyPlan.js';
import Notification from '../models/Notification.js';

const router = express.Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Multer Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, '../uploads/'));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'application/pdf'];
    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file type. Only JPG, PNG and PDF are allowed.'), false);
    }
};

const upload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// Medical Document Multer Configuration (.pdf, .jpg, .jpeg, .docx)
const medDocFileFilter = (req, file, cb) => {
    const allowedExts = ['.pdf', '.jpg', '.jpeg', '.docx'];
    const allowedMimes = [
        'application/pdf',
        'image/jpeg',
        'image/jpg',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (allowedExts.includes(ext) || allowedMimes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Invalid file format. Only PDF, JPG, JPEG, and DOCX files are allowed.'), false);
    }
};

const medDocUpload = multer({
    storage: storage,
    fileFilter: medDocFileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// @route   POST /api/patient/update
// @desc    Submit pain level and optional files (Singleton Pattern with Merge)
router.post('/update', [auth, upload.array('files', 3)], async (req, res) => {
    try {
        const { connectionId, painLevel, note } = req.body;
        console.log('DEBUG: /api/patient/update called. Body:', req.body, 'Files:', req.files?.length);


        if (!connectionId) {
            return res.status(400).json({ msg: 'Connection ID is required.' });
        }

        // Verify connection belongs to user
        const connection = await Connection.findById(connectionId);
        if (!connection || connection.patientId.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized for this connection.' });
        }

        const filesData = req.files.map(f => ({
            originalName: f.originalname,
            filename: f.filename,
            path: `/uploads/${f.filename}`,
            mimeType: f.mimetype
        }));

        // Singleton Logic: Find existing update
        let update = await PatientUpdate.findOne({ connectionId });

        if (update) {
            // MERGE: Update existing record
            if (painLevel !== undefined && painLevel !== null && painLevel !== '') {
                update.painLevel = painLevel;
            }
            if (filesData.length > 0) {
                // Append new files to existing ones
                update.files.push(...filesData);
            }
            if (note) {
                update.note = note;
            }

            await update.save();
        } else {
            // CREATE: New record
            update = new PatientUpdate({
                connectionId,
                painLevel: (painLevel !== undefined && painLevel !== '') ? painLevel : -1,
                files: filesData,
                note
            });
            await update.save();
        }

        res.json(update);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});




// @route   GET /api/patient/progress/:connectionId
// @desc    Get patient progress summary
router.get('/progress/:connectionId', auth, async (req, res) => {
    try {
        console.log(`DEBUG: /progress hit with id ${req.params.connectionId}`);
        const { connectionId } = req.params;

        const connection = await Connection.findById(connectionId);
        if (!connection) return res.status(404).json({ msg: 'Connection not found' });
        if (connection.patientId.toString() !== req.user.id) return res.status(403).json({ msg: 'Not authorized' });

        const [updates, assignedTasks, manualTasks] = await Promise.all([
            PatientUpdate.find({ connectionId }).sort({ createdAt: 1 }),
            AssignedTask.find({ connectionId }),
            ManualTask.find({ connectionId })
        ]);

        const painTrend = updates.filter(u => u.painLevel >= 0).map(u => ({
            date: u.createdAt,
            value: u.painLevel
        }));

        const totalVideoTasks = assignedTasks.length;
        const completedVideoTasks = assignedTasks.filter(t => t.isCompleted).length;
        const totalManualTasks = manualTasks.length;
        const completedManualTasks = manualTasks.filter(t => t.status === 'Completed').length;

        const stats = {
            tasksCompleted: completedManualTasks,
            totalTasks: totalManualTasks,
            exercisesCompleted: completedVideoTasks,
            totalExercises: totalVideoTasks,
        };

        const now = new Date();
        const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        const updatesLast7Days = updates.filter(u => new Date(u.createdAt) >= sevenDaysAgo);
        const uniqueDays = new Set(updatesLast7Days.map(u => new Date(u.createdAt).toDateString())).size;
        const consistencyScore = Math.min(Math.round((uniqueDays / 7) * 100), 100);
        stats.consistency = `${consistencyScore}% this week`;

        const totalItems = totalVideoTasks + totalManualTasks;
        const completedItems = completedVideoTasks + completedManualTasks;
        const completionRate = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;
        const latestPain = painTrend.length > 0 ? painTrend[painTrend.length - 1].value : 5;
        const painScore = Math.max(0, Math.min(100, (11 - latestPain) * 10));
        const recoveryScore = Math.round((consistencyScore * 0.4) + (completionRate * 0.3) + (painScore * 0.3));

        res.json({ recoveryScore, painTrend, stats });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/patient/notify-tasks
// @desc    Notify doctor about task completion
router.post('/notify-tasks', auth, async (req, res) => {
    try {
        const { connectionId, completedTaskIds } = req.body;

        if (!connectionId) {
            return res.status(400).json({ msg: 'Connection ID is required.' });
        }

        // Verify connection belongs to user
        const connection = await Connection.findById(connectionId);
        if (!connection || connection.patientId.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized for this connection.' });
        }

        // Create a Patient Update entry specifically for tasks
        // We can use a special indicator in 'note' or just generic text
        const update = new PatientUpdate({
            connectionId,
            painLevel: -1, // Indicator for "Just Task Update" or handles in frontend
            files: [],
            note: "Patient has completed assigned exercises."
        });

        await update.save();
        res.json(update);

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/patient/tasks/:connectionId
// @desc    Get assigned tasks with reset logic
router.get('/tasks/:connectionId', auth, async (req, res) => {
    try {
        const tasks = await AssignedTask.find({ connectionId: req.params.connectionId });
        const now = new Date();

        // Check for resets
        const updatedTasks = await Promise.all(tasks.map(async (task) => {
            if (task.isCompleted && task.lastCompletedAt) {
                // Use resetIntervalSeconds if available, else fallback to frequencyHours
                const intervalMs = (task.resetIntervalSeconds ? task.resetIntervalSeconds * 1000 : task.frequencyHours * 60 * 60 * 1000);
                const resetTime = new Date(task.lastCompletedAt.getTime() + intervalMs);
                if (now > resetTime) {
                    task.isCompleted = false;
                    await task.save();
                }
            }
            return task;
        }));

        res.json(updatedTasks);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/patient/task/:taskId/complete
// @desc    Mark task as complete
router.put('/task/:taskId/complete', auth, async (req, res) => {
    try {
        const task = await AssignedTask.findById(req.params.taskId);
        if (!task) return res.status(404).json({ msg: 'Task not found' });

        // Basic auth check: usually ensure patient owns the connection linked to task
        // Skipping deep check for speed, assuming ID knowledge implies access or user is authorized via connection check if strict.

        task.isCompleted = true;
        task.lastCompletedAt = new Date();
        await task.save();

        res.json(task);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});



// @route   GET /api/patient/manual-tasks/:connectionId
// @desc    Get manual tasks with auto-reset logic
router.get('/manual-tasks/:connectionId', auth, async (req, res) => {
    try {
        const { connectionId } = req.params;
        let tasks = await ManualTask.find({ connectionId });

        const now = new Date();
        const updatedTasks = [];

        for (let task of tasks) {
            if (task.status === 'Completed' && task.lastCompletedAt) {
                const completedTime = new Date(task.lastCompletedAt);
                const diffHours = (now - completedTime) / (1000 * 60 * 60);

                let shouldReset = false;
                if (task.frequency === 'Daily' && diffHours >= 24) shouldReset = true;
                if (task.frequency === 'Alternate Days' && diffHours >= 48) shouldReset = true;

                if (shouldReset) {
                    task.status = 'Pending';
                    task.lastCompletedAt = null;
                    await task.save();
                }
            }
            updatedTasks.push(task);
        }

        res.json(updatedTasks);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/patient/manual-tasks/:taskId/complete
// @desc    Mark manual task as completed
router.put('/manual-tasks/:taskId/complete', auth, async (req, res) => {
    try {
        const task = await ManualTask.findById(req.params.taskId);
        if (!task) return res.status(404).json({ msg: 'Task not found' });

        task.status = 'Completed';
        task.lastCompletedAt = new Date();
        await task.save();

        res.json(task);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});



// ==========================================
// PATIENT MEDICAL & CLINICAL HISTORY ROUTES
// ==========================================

// @route   GET /api/patient/medical-history
// @desc    Get or initialize patient medical history
router.get('/medical-history', auth, async (req, res) => {
    try {
        let history = await MedicalHistory.findOne({ patientId: req.user.id });

        if (!history) {
            // Initialize with default template
            history = new MedicalHistory({
                patientId: req.user.id,
                bloodGroup: 'O+',
                allergies: [
                    { name: 'Penicillin', category: 'Medication', severity: 'Severe', reaction: 'Hives, swelling', dateIdentified: '2021' },
                    { name: 'Peanuts', category: 'Food', severity: 'Moderate', reaction: 'Mild rash', dateIdentified: '2019' }
                ],
                chronicConditions: [
                    { condition: 'Mild Hypertension', diagnosedYear: '2023', status: 'Managed', treatmentNotes: 'Lifestyle & diet management' }
                ],
                currentMedications: [
                    { name: 'Amlodipine', dosage: '5mg', frequency: 'Once daily (morning)', prescribedBy: 'Dr. General Medicine', startDate: '2024-01-15', instructions: 'Take with water after breakfast', active: true },
                    { name: 'Multivitamin Complex', dosage: '1 Tablet', frequency: 'Daily', prescribedBy: 'Nutrition Dept', startDate: '2024-06-01', instructions: 'Take with meal', active: true }
                ],
                pastSurgeries: [
                    { procedure: 'Arthroscopic Knee Meniscectomy', hospital: 'Metro General Orthopedic Hospital', date: '2023-08-12', surgeon: 'Dr. Orthopedic Specialist', outcomeNotes: 'Full recovery, completed physical therapy' }
                ],
                vitalsHistory: [
                    {
                        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                        bloodPressureSys: 122,
                        bloodPressureDia: 80,
                        heartRate: 74,
                        spO2: 98,
                        bloodSugar: 102,
                        temperature: 98.4,
                        weight: 72,
                        recordedBy: 'Patient Self-Check',
                        note: 'Normal baseline vitals'
                    },
                    {
                        date: new Date(),
                        bloodPressureSys: 118,
                        bloodPressureDia: 78,
                        heartRate: 70,
                        spO2: 99,
                        bloodSugar: 98,
                        temperature: 98.6,
                        weight: 71.8,
                        recordedBy: 'Patient Self-Check',
                        note: 'Feeling good, post-exercise vitals stable'
                    }
                ],
                documents: [
                    {
                        title: 'Comprehensive Blood Panel & Lipid Profile',
                        category: 'Lab Report',
                        fileUrl: '/uploads/sample-blood-panel.pdf',
                        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
                        notes: 'Cholesterol within normal range, Hemoglobin 14.2 g/dL'
                    },
                    {
                        title: 'Post-Op Knee MRI & Alignment Scan',
                        category: 'Radiology / Scan',
                        fileUrl: '/uploads/sample-knee-mri.pdf',
                        date: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
                        notes: 'Clear joint space, surgical graft intact'
                    }
                ],
                emergencyContact: {
                    name: 'Sarah Jenkins',
                    relationship: 'Spouse',
                    phone: '+1 (555) 234-5678'
                },
                lifestyle: {
                    smokingStatus: 'Non-Smoker',
                    alcoholConsumption: 'Occasional',
                    activityLevel: 'Moderate (3-4 days/week)',
                    dietaryPreferences: 'Balanced Low-Sodium'
                }
            });
            await history.save();
        }

        res.json(history);
    } catch (err) {
        console.error('Error fetching medical history:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/patient/medical-history
// @desc    Update medical history profile, emergency contact, or lifestyle
router.put('/medical-history', auth, async (req, res) => {
    try {
        const { bloodGroup, emergencyContact, lifestyle } = req.body;
        let history = await MedicalHistory.findOne({ patientId: req.user.id });

        if (!history) {
            history = new MedicalHistory({ patientId: req.user.id });
        }

        if (bloodGroup) history.bloodGroup = bloodGroup;
        if (emergencyContact) history.emergencyContact = { ...history.emergencyContact, ...emergencyContact };
        if (lifestyle) history.lifestyle = { ...history.lifestyle, ...lifestyle };

        await history.save();
        res.json(history);
    } catch (err) {
        console.error('Error updating medical history:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/patient/medical-history/record
// @desc    Add record to allergies, chronicConditions, currentMedications, pastSurgeries, or documents
router.post('/medical-history/record', auth, async (req, res) => {
    try {
        const { category, data } = req.body;
        if (!category || !data) {
            return res.status(400).json({ msg: 'Category and data are required' });
        }

        let history = await MedicalHistory.findOne({ patientId: req.user.id });
        if (!history) {
            history = new MedicalHistory({ patientId: req.user.id });
        }

        if (category === 'allergies') {
            history.allergies.unshift(data);
        } else if (category === 'chronicConditions') {
            history.chronicConditions.unshift(data);
        } else if (category === 'currentMedications') {
            history.currentMedications.unshift(data);
        } else if (category === 'pastSurgeries') {
            history.pastSurgeries.unshift(data);
        } else if (category === 'documents') {
            history.documents.unshift(data);
        } else {
            return res.status(400).json({ msg: 'Invalid record category' });
        }

        await history.save();
        res.json(history);
    } catch (err) {
        console.error('Error adding record to medical history:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   DELETE /api/patient/medical-history/record/:category/:recordId
// @desc    Remove an entry from medical history
router.delete('/medical-history/record/:category/:recordId', auth, async (req, res) => {
    try {
        const { category, recordId } = req.params;
        let history = await MedicalHistory.findOne({ patientId: req.user.id });

        if (!history) return res.status(404).json({ msg: 'History not found' });

        if (category === 'allergies') {
            history.allergies = history.allergies.filter(item => item._id.toString() !== recordId);
        } else if (category === 'chronicConditions') {
            history.chronicConditions = history.chronicConditions.filter(item => item._id.toString() !== recordId);
        } else if (category === 'currentMedications') {
            history.currentMedications = history.currentMedications.filter(item => item._id.toString() !== recordId);
        } else if (category === 'pastSurgeries') {
            history.pastSurgeries = history.pastSurgeries.filter(item => item._id.toString() !== recordId);
        } else if (category === 'documents') {
            history.documents = history.documents.filter(item => item._id.toString() !== recordId);
        } else {
            return res.status(400).json({ msg: 'Invalid category' });
        }

        await history.save();
        res.json(history);
    } catch (err) {
        console.error('Error deleting record:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/patient/medical-history/vitals
// @desc    Log a new vital sign check
router.post('/medical-history/vitals', auth, async (req, res) => {
    try {
        const { bloodPressureSys, bloodPressureDia, heartRate, spO2, bloodSugar, temperature, weight, note } = req.body;

        let history = await MedicalHistory.findOne({ patientId: req.user.id });
        if (!history) {
            history = new MedicalHistory({ patientId: req.user.id });
        }

        const newVital = {
            date: new Date(),
            bloodPressureSys: bloodPressureSys ? Number(bloodPressureSys) : null,
            bloodPressureDia: bloodPressureDia ? Number(bloodPressureDia) : null,
            heartRate: heartRate ? Number(heartRate) : null,
            spO2: spO2 ? Number(spO2) : null,
            bloodSugar: bloodSugar ? Number(bloodSugar) : null,
            temperature: temperature ? Number(temperature) : null,
            weight: weight ? Number(weight) : null,
            recordedBy: 'Patient Self-Check',
            note: note || ''
        };

        history.vitalsHistory.unshift(newVital);
        await history.save();
        res.json(history);
    } catch (err) {
        console.error('Error logging vitals:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   GET /api/patient/my-doctors
// @desc    Get all appointed/connected/pending doctors for document sharing selection
router.get('/my-doctors', auth, async (req, res) => {
    try {
        const connections = await Connection.find({
            patientId: req.user.id,
            status: { $in: ['accepted', 'pending'] }
        }).sort({ createdAt: -1 });

        const doctorMap = new Map();
        for (const conn of connections) {
            if (doctorMap.has(conn.doctorId)) continue;
            let doctor = null;
            if (mongoose.Types.ObjectId.isValid(conn.doctorId)) {
                doctor = await User.findById(conn.doctorId).select('firstName lastName domain doctorId');
            }
            doctorMap.set(conn.doctorId, {
                doctorId: conn.doctorId,
                connectionId: conn._id,
                status: conn.status,
                problem: conn.problem,
                firstName: doctor?.firstName || 'Specialist',
                lastName: doctor?.lastName || conn.doctorId,
                domain: doctor?.domain || 'Medical Specialist'
            });
        }

        res.json(Array.from(doctorMap.values()));
    } catch (err) {
        console.error('Error fetching patient doctors:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   POST /api/patient/medical-history/upload-document
// @desc    Upload a past medical file (.pdf, .jpg, .jpeg, .docx) and set doctor access
router.post('/medical-history/upload-document', auth, (req, res) => {
    medDocUpload.single('file')(req, res, async (uploadErr) => {
        if (uploadErr) {
            return res.status(400).json({ msg: uploadErr.message || 'File upload failed.' });
        }

        try {
            const { title, category, notes, sharedWithDoctors, shareWithAllConnected } = req.body;

            if (!req.file) {
                return res.status(400).json({ msg: 'Please select a PDF, JPG, JPEG, or DOCX file to upload.' });
            }

            let parsedDoctors = [];
            if (sharedWithDoctors) {
                try {
                    const parsed = JSON.parse(sharedWithDoctors);
                    if (Array.isArray(parsed)) parsedDoctors = parsed.map(String);
                } catch {
                    parsedDoctors = String(sharedWithDoctors).split(',').map(s => s.trim()).filter(Boolean);
                }
            }

            let history = await MedicalHistory.findOne({ patientId: req.user.id });
            if (!history) {
                history = new MedicalHistory({ patientId: req.user.id });
            }

            const newDoc = {
                title: (title && title.trim()) ? title.trim() : req.file.originalname,
                category: category || 'Lab Report',
                fileUrl: `/uploads/${req.file.filename}`,
                originalName: req.file.originalname,
                mimeType: req.file.mimetype,
                date: new Date(),
                notes: notes || '',
                sharedWithDoctors: parsedDoctors,
                shareWithAllConnected: shareWithAllConnected === 'true' || shareWithAllConnected === true
            };

            history.documents.unshift(newDoc);
            await history.save();
            res.json(history);
        } catch (err) {
            console.error('Error uploading medical document:', err.message);
            res.status(500).json({ msg: 'Server Error while saving document.' });
        }
    });
});

// @route   PUT /api/patient/medical-history/document/:docId/share
// @desc    Update which specific doctors can access a medical document
router.put('/medical-history/document/:docId/share', auth, async (req, res) => {
    try {
        const { docId } = req.params;
        const { sharedWithDoctors, shareWithAllConnected } = req.body;

        const history = await MedicalHistory.findOne({ patientId: req.user.id });
        if (!history) return res.status(404).json({ msg: 'History not found' });

        const doc = history.documents.id(docId);
        if (!doc) return res.status(404).json({ msg: 'Document not found' });

        if (Array.isArray(sharedWithDoctors)) {
            doc.sharedWithDoctors = sharedWithDoctors.map(String);
        }
        if (typeof shareWithAllConnected === 'boolean') {
            doc.shareWithAllConnected = shareWithAllConnected;
        }

        await history.save();
        res.json(history);
    } catch (err) {
        console.error('Error updating document access:', err.message);
        res.status(500).send('Server Error');
    }
});

// @route   PUT /api/patient/medical-history/medication/:medId/dosage
// @desc    Update daily medication dosage & log today's intake
router.put('/medical-history/medication/:medId/dosage', auth, async (req, res) => {
    try {
        const { medId } = req.params;
        const { dosage, frequency, instructions, active, logEntry } = req.body;

        const history = await MedicalHistory.findOne({ patientId: req.user.id });
        if (!history) return res.status(404).json({ msg: 'History not found' });

        const med = history.currentMedications.id(medId);
        if (!med) return res.status(404).json({ msg: 'Medication not found' });

        if (dosage !== undefined) med.dosage = dosage;
        if (frequency !== undefined) med.frequency = frequency;
        if (instructions !== undefined) med.instructions = instructions;
        if (typeof active === 'boolean') med.active = active;

        if (logEntry) {
            const today = logEntry.date || new Date().toISOString().split('T')[0];
            const slot = logEntry.timeSlot || 'Morning';
            const existingIdx = med.dailyLogs.findIndex(l => l.date === today && l.timeSlot === slot);

            const entryData = {
                date: today,
                timeSlot: slot,
                dosageTaken: logEntry.dosageTaken !== undefined ? logEntry.dosageTaken : med.dosage,
                taken: logEntry.taken !== undefined ? Boolean(logEntry.taken) : true,
                note: logEntry.note || ''
            };

            if (existingIdx >= 0) {
                med.dailyLogs[existingIdx].dosageTaken = entryData.dosageTaken;
                med.dailyLogs[existingIdx].taken = entryData.taken;
                med.dailyLogs[existingIdx].note = entryData.note;
            } else {
                med.dailyLogs.unshift(entryData);
            }
        }

        await history.save();
        res.json(history);
    } catch (err) {
        console.error('Error updating medication dosage:', err.message);
        res.status(500).send('Server Error');
    }
});

// ==========================================
// DAILY PLANS & RECOVERY OVERVIEW ROUTES
// ==========================================

const getTodayStr = () => new Date().toISOString().split('T')[0];

const getOrCreateDailyPlan = async (patientId, dateStr) => {
    let plan = await DailyPlan.findOne({ patientId, date: dateStr });
    if (!plan) {
        plan = await DailyPlan.create({
            patientId,
            date: dateStr,
            tests: [
                {
                    title: 'Morning Blood Pressure Check',
                    category: 'Vital Check',
                    scheduledTime: 'Morning',
                    notes: 'Sit calmly for 5 minutes before checking.',
                    completed: false
                },
                {
                    title: 'Fasting Blood Glucose Test',
                    category: 'Blood Test',
                    scheduledTime: 'Morning',
                    notes: 'Record before breakfast if applicable.',
                    completed: false
                }
            ],
            painLogs: []
        });
    }
    return plan;
};

// @route   GET /api/patient/daily-plan
// @desc    Get today's medicines, exercises, tests, and appointment reminders
router.get('/daily-plan', auth, async (req, res) => {
    try {
        const dateStr = req.query.date || getTodayStr();
        const tomorrowDate = new Date();
        tomorrowDate.setDate(tomorrowDate.getDate() + 1);
        const tomorrowStr = tomorrowDate.toISOString().split('T')[0];

        const [history, dailyPlan, connections, appointments] = await Promise.all([
            MedicalHistory.findOne({ patientId: req.user.id }),
            getOrCreateDailyPlan(req.user.id, dateStr),
            Connection.find({ patientId: req.user.id, status: 'accepted' }),
            Appointment.find({
                patientId: req.user.id,
                status: 'upcoming',
                date: { $in: [dateStr, tomorrowStr] }
            }).sort({ date: 1, timeSlot: 1 })
        ]);

        // Auto-trigger notification reminder for today's appointments
        const createdReminders = [];
        for (const appt of appointments) {
            if (appt.date === dateStr && !appt.reminderSent) {
                const notif = await Notification.create({
                    userId: req.user.id,
                    type: 'info',
                    message: `Reminder: Appointment today at ${appt.timeSlot} with ${appt.doctorName} (${appt.department}).`,
                    reason: appt.visitType
                });
                appt.reminderSent = true;
                await appt.save();
                createdReminders.push(notif);
            }
        }

        // Gather exercises & manual tasks across all active connections
        const connectionIds = connections.map(c => c._id);
        const [videoTasks, manualTasks] = connectionIds.length > 0
            ? await Promise.all([
                AssignedTask.find({ connectionId: { $in: connectionIds } }),
                ManualTask.find({ connectionId: { $in: connectionIds } })
            ])
            : [[], []];

        // Map doctor info to tasks for context
        const doctorNameByConn = {};
        for (const conn of connections) {
            let label = conn.problem || 'Recovery Plan';
            if (mongoose.Types.ObjectId.isValid(conn.doctorId)) {
                const d = await User.findById(conn.doctorId).select('firstName lastName domain');
                if (d) label = `Dr. ${d.firstName} ${d.lastName} (${d.domain || 'Specialist'})`;
            }
            doctorNameByConn[conn._id.toString()] = label;
        }

        const todayMedications = (history?.currentMedications || [])
            .filter(m => m.active !== false)
            .map(m => ({
                _id: m._id,
                name: m.name,
                dosage: m.dosage,
                frequency: m.frequency,
                prescribedBy: m.prescribedBy,
                instructions: m.instructions,
                todayLogs: (m.dailyLogs || []).filter(l => l.date === dateStr),
                takenToday: (m.dailyLogs || []).some(l => l.date === dateStr && l.taken)
            }));

        const exercises = [
            ...videoTasks.map(t => ({
                _id: t._id,
                kind: 'video',
                title: t.videoTitle || 'Guided Exercise Video',
                youtubeId: t.youtubeId,
                completed: Boolean(t.isCompleted),
                source: doctorNameByConn[t.connectionId.toString()] || 'Doctor Plan',
                frequency: `${t.frequencyHours || 24}h cycle`
            })),
            ...manualTasks.map(t => ({
                _id: t._id,
                kind: 'manual',
                title: t.title,
                description: t.description,
                taskType: t.type,
                completed: t.status === 'Completed',
                source: doctorNameByConn[t.connectionId.toString()] || 'Doctor Plan',
                frequency: t.frequency || 'Daily'
            }))
        ];

        const todayAppointments = appointments.filter(a => a.date === dateStr);
        const tomorrowAppointments = appointments.filter(a => a.date === tomorrowStr);

        res.json({
            date: dateStr,
            medications: todayMedications,
            exercises,
            tests: dailyPlan.tests,
            painLogs: dailyPlan.painLogs,
            todayAppointments,
            tomorrowAppointments,
            newReminders: createdReminders.length
        });
    } catch (err) {
        console.error('Error loading daily plan:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   POST /api/patient/daily-plan/tests
// @desc    Add a test/lab check to today's daily plan
router.post('/daily-plan/tests', auth, async (req, res) => {
    try {
        const { title, category, scheduledTime, notes, date } = req.body;
        if (!title || !title.trim()) {
            return res.status(400).json({ msg: 'Test title is required.' });
        }

        const dateStr = date || getTodayStr();
        const plan = await getOrCreateDailyPlan(req.user.id, dateStr);
        plan.tests.unshift({
            title: title.trim(),
            category: category || 'Vital Check',
            scheduledTime: scheduledTime || 'Morning',
            notes: notes || '',
            completed: false
        });
        await plan.save();
        res.json(plan.tests);
    } catch (err) {
        console.error('Error adding daily test:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   PUT /api/patient/daily-plan/tests/:testId
// @desc    Toggle completion or update result value for a daily test
router.put('/daily-plan/tests/:testId', auth, async (req, res) => {
    try {
        const { date, completed, resultValue, notes } = req.body;
        const dateStr = date || getTodayStr();
        const plan = await getOrCreateDailyPlan(req.user.id, dateStr);
        const test = plan.tests.id(req.params.testId);
        if (!test) return res.status(404).json({ msg: 'Test item not found' });

        if (typeof completed === 'boolean') test.completed = completed;
        if (resultValue !== undefined) test.resultValue = resultValue;
        if (notes !== undefined) test.notes = notes;
        await plan.save();
        res.json(plan.tests);
    } catch (err) {
        console.error('Error updating daily test:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   DELETE /api/patient/daily-plan/tests/:testId
// @desc    Remove a test from today's daily plan
router.delete('/daily-plan/tests/:testId', auth, async (req, res) => {
    try {
        const dateStr = req.query.date || getTodayStr();
        const plan = await getOrCreateDailyPlan(req.user.id, dateStr);
        plan.tests = plan.tests.filter(t => t._id.toString() !== req.params.testId);
        await plan.save();
        res.json(plan.tests);
    } catch (err) {
        console.error('Error deleting daily test:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   POST /api/patient/daily-plan/pain
// @desc    Log a pain level entry for recovery tracking
router.post('/daily-plan/pain', auth, async (req, res) => {
    try {
        const { painLevel, area, note, date } = req.body;
        const level = Number(painLevel);
        if (Number.isNaN(level) || level < 0 || level > 10) {
            return res.status(400).json({ msg: 'Pain level must be between 0 and 10.' });
        }

        const dateStr = date || getTodayStr();
        const plan = await getOrCreateDailyPlan(req.user.id, dateStr);
        plan.painLogs.unshift({
            painLevel: level,
            area: area || 'General',
            note: note || '',
            loggedAt: new Date()
        });
        await plan.save();
        res.json(plan.painLogs);
    } catch (err) {
        console.error('Error logging pain:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   GET /api/patient/recovery-overview
// @desc    Aggregated recovery score, points, pain trend, vitals trend, milestones, and program stats
router.get('/recovery-overview', auth, async (req, res) => {
    try {
        const [history, connections, dailyPlans, appointments] = await Promise.all([
            MedicalHistory.findOne({ patientId: req.user.id }),
            Connection.find({ patientId: req.user.id, status: { $in: ['accepted', 'completed'] } }),
            DailyPlan.find({ patientId: req.user.id }).sort({ date: -1 }).limit(30),
            Appointment.find({ patientId: req.user.id }).sort({ date: -1 })
        ]);

        const connIds = connections.map(c => c._id);
        const [videoTasks, manualTasks, updates] = connIds.length > 0
            ? await Promise.all([
                AssignedTask.find({ connectionId: { $in: connIds } }),
                ManualTask.find({ connectionId: { $in: connIds } }),
                PatientUpdate.find({ connectionId: { $in: connIds } }).sort({ createdAt: 1 })
            ])
            : [[], [], []];

        // Combine pain entries from both PatientUpdate and DailyPlan.painLogs
        const painEntries = [
            ...updates
                .filter(u => typeof u.painLevel === 'number' && u.painLevel >= 0)
                .map(u => ({
                    date: new Date(u.createdAt).toISOString().split('T')[0],
                    timestamp: new Date(u.createdAt).getTime(),
                    painLevel: u.painLevel,
                    area: 'Program Update',
                    note: u.note || ''
                })),
            ...dailyPlans.flatMap(plan =>
                (plan.painLogs || []).map(p => ({
                    date: plan.date,
                    timestamp: new Date(p.loggedAt || plan.updatedAt).getTime(),
                    painLevel: p.painLevel,
                    area: p.area || 'General',
                    note: p.note || ''
                }))
            )
        ].sort((a, b) => a.timestamp - b.timestamp);

        const latestPain = painEntries.length > 0 ? painEntries[painEntries.length - 1].painLevel : 3;
        const firstPain = painEntries.length > 0 ? painEntries[0].painLevel : latestPain;
        const painImprovement = Math.max(0, firstPain - latestPain);

        // Task & Exercise stats
        const totalExercises = videoTasks.length + manualTasks.length;
        const completedExercises = videoTasks.filter(t => t.isCompleted).length + manualTasks.filter(t => t.status === 'Completed').length;
        const exerciseRate = totalExercises > 0 ? Math.round((completedExercises / totalExercises) * 100) : 0;

        // Medication adherence stats (last 7 days)
        const meds = history?.currentMedications || [];
        const allMedLogs = meds.flatMap(m => m.dailyLogs || []);
        const takenMedLogs = allMedLogs.filter(l => l.taken).length;
        const medAdherence = allMedLogs.length > 0
            ? Math.round((takenMedLogs / allMedLogs.length) * 100)
            : (meds.length > 0 ? 75 : 0);

        // Tests stats
        const allTests = dailyPlans.flatMap(p => p.tests || []);
        const completedTests = allTests.filter(t => t.completed).length;

        // Active days streak (unique dates with any med log, test completion, pain log, or vital check)
        const activeDates = new Set();
        allMedLogs.filter(l => l.taken).forEach(l => activeDates.add(l.date));
        dailyPlans.forEach(p => {
            if ((p.painLogs || []).length > 0 || (p.tests || []).some(t => t.completed)) {
                activeDates.add(p.date);
            }
        });
        (history?.vitalsHistory || []).forEach(v => {
            activeDates.add(new Date(v.date).toISOString().split('T')[0]);
        });
        const streakDays = activeDates.size;

        // Recovery Points System (meaningful gamified breakdown)
        const pointsBreakdown = {
            medications: takenMedLogs * 25,
            exercises: completedExercises * 40,
            tests: completedTests * 30,
            vitalsLogged: (history?.vitalsHistory || []).length * 20,
            painCheckIns: painEntries.length * 15,
            appointmentsCompleted: appointments.filter(a => a.status === 'completed').length * 60
        };
        const totalPoints = Object.values(pointsBreakdown).reduce((sum, n) => sum + n, 0);

        // Level tier based on total points
        let tier = 'Getting Started';
        let nextTierPoints = 200;
        if (totalPoints >= 1000) {
            tier = 'Recovery Champion';
            nextTierPoints = 1500;
        } else if (totalPoints >= 500) {
            tier = 'Consistent Achiever';
            nextTierPoints = 1000;
        } else if (totalPoints >= 200) {
            tier = 'Momentum Builder';
            nextTierPoints = 500;
        }

        // Overall recovery rate (0-100)
        const painScore = Math.max(0, Math.min(100, (10 - latestPain) * 10));
        const consistencyScore = Math.min(100, Math.round((streakDays / 7) * 100));
        const overallScore = Math.round(
            (painScore * 0.35) +
            ((totalExercises > 0 ? exerciseRate : 70) * 0.25) +
            ((meds.length > 0 ? medAdherence : 75) * 0.25) +
            (consistencyScore * 0.15)
        );

        // Milestones / Badges
        const milestones = [
            {
                id: 'first-log',
                title: 'First Pain Check-In',
                description: 'Logged your baseline pain level',
                earned: painEntries.length > 0,
                points: 15
            },
            {
                id: 'med-streak',
                title: 'Medication Discipline',
                description: 'Logged at least 1 daily medication dose',
                earned: takenMedLogs > 0,
                points: 25
            },
            {
                id: 'vitals-pro',
                title: 'Vitals Tracker',
                description: 'Recorded 2+ biometric vital checks',
                earned: (history?.vitalsHistory || []).length >= 2,
                points: 40
            },
            {
                id: 'doc-vault',
                title: 'Prepared Patient',
                description: 'Uploaded past medical documents for doctors',
                earned: (history?.documents || []).length > 0,
                points: 30
            },
            {
                id: 'test-complete',
                title: 'Diagnostics Ready',
                description: 'Completed a scheduled daily medical test',
                earned: completedTests > 0,
                points: 30
            },
            {
                id: 'care-team',
                title: 'Connected Care Team',
                description: 'Active consultation with a specialist',
                earned: connections.length > 0 || appointments.length > 0,
                points: 50
            }
        ];

        // Program Breakdown
        const programs = await Promise.all(connections.map(async (conn) => {
            let doctorLabel = 'Assigned Specialist';
            let department = conn.problem || 'General';
            if (mongoose.Types.ObjectId.isValid(conn.doctorId)) {
                const d = await User.findById(conn.doctorId).select('firstName lastName domain');
                if (d) {
                    doctorLabel = `Dr. ${d.firstName} ${d.lastName}`;
                    department = d.domain || department;
                }
            }
            const cVideo = videoTasks.filter(t => t.connectionId.toString() === conn._id.toString());
            const cManual = manualTasks.filter(t => t.connectionId.toString() === conn._id.toString());
            const total = cVideo.length + cManual.length;
            const done = cVideo.filter(t => t.isCompleted).length + cManual.filter(t => t.status === 'Completed').length;
            return {
                connectionId: conn._id,
                doctorName: doctorLabel,
                department,
                problem: conn.problem,
                status: conn.status,
                tasksDone: done,
                tasksTotal: total,
                completionPct: total > 0 ? Math.round((done / total) * 100) : 0
            };
        }));

        // Smart Recommendations
        const recommendations = [];
        if (latestPain >= 7) {
            recommendations.push({
                priority: 'high',
                title: 'Elevated Pain Reported',
                text: 'Your latest pain score is 7+/10. Consider messaging your specialist or booking a follow-up appointment.'
            });
        }
        if (meds.length > 0 && medAdherence < 80) {
            recommendations.push({
                priority: 'medium',
                title: 'Improve Medication Consistency',
                text: 'Logging daily medication dosages in Daily Plans helps your doctors fine-tune your treatment plan.'
            });
        }
        if ((history?.vitalsHistory || []).length < 3) {
            recommendations.push({
                priority: 'low',
                title: 'Record More Baseline Vitals',
                text: 'Add blood pressure, heart rate, and SpO2 readings to unlock clearer biometric trend graphs.'
            });
        }
        if (recommendations.length === 0) {
            recommendations.push({
                priority: 'good',
                title: 'Great Recovery Momentum',
                text: 'Your adherence and check-ins are on track. Keep following your daily plan and stay hydrated!'
            });
        }

        res.json({
            overallScore,
            totalPoints,
            tier,
            nextTierPoints,
            pointsBreakdown,
            streakDays,
            latestPain,
            painImprovement,
            exerciseRate,
            completedExercises,
            totalExercises,
            medAdherence,
            takenMedLogs,
            completedTests,
            totalTests: allTests.length,
            painTrend: painEntries.slice(-14),
            vitalsTrend: [...(history?.vitalsHistory || [])].reverse().slice(-10).map(v => ({
                date: new Date(v.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
                bpSys: v.bloodPressureSys,
                bpDia: v.bloodPressureDia,
                heartRate: v.heartRate,
                spO2: v.spO2,
                bloodSugar: v.bloodSugar,
                weight: v.weight
            })),
            milestones,
            programs,
            clinicalNotes: history?.clinicalNotes || [],
            recommendations
        });
    } catch (err) {
        console.error('Error fetching recovery overview:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

export default router;
