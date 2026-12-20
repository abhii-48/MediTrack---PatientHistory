import express from 'express';
import mongoose from 'mongoose';
import auth from '../middleware/auth.js';
import Appointment from '../models/Appointment.js';
import Notification from '../models/Notification.js';
import MedicalHistory from '../models/MedicalHistory.js';
import User from '../models/User.js';

const router = express.Router();

const STANDARD_SLOTS = [
    '09:00 AM',
    '09:30 AM',
    '10:00 AM',
    '10:30 AM',
    '11:00 AM',
    '11:30 AM',
    '02:00 PM',
    '02:30 PM',
    '03:00 PM',
    '03:30 PM',
    '04:00 PM',
    '04:30 PM',
    '05:00 PM'
];

// @route   GET /api/appointments
// @desc    Get all appointments for the logged-in patient (auto-triggers today/tomorrow reminders)
router.get('/', auth, async (req, res) => {
    try {
        const { status } = req.query;
        const filter = { patientId: req.user.id };
        if (status && ['upcoming', 'completed', 'cancelled'].includes(status)) {
            filter.status = status;
        }

        const appointments = await Appointment.find(filter).sort({ date: -1, createdAt: -1 });

        // Ensure reminders exist for today's upcoming appointments
        const today = new Date().toISOString().split('T')[0];
        for (const appt of appointments) {
            if (appt.status === 'upcoming' && appt.date === today && !appt.reminderSent) {
                await Notification.create({
                    userId: req.user.id,
                    type: 'info',
                    message: `Reminder: You have an appointment today at ${appt.timeSlot} with ${appt.doctorName} (${appt.department}).`,
                    reason: appt.visitType
                });
                appt.reminderSent = true;
                await appt.save();
            }
        }

        res.json(appointments);
    } catch (err) {
        console.error('Error fetching appointments:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   GET /api/appointments/availability
// @desc    Check available time slots for a specific doctor and date
router.get('/availability', auth, async (req, res) => {
    try {
        const { doctorId, date } = req.query;
        if (!doctorId || !date) {
            return res.status(400).json({ msg: 'doctorId and date are required' });
        }

        const booked = await Appointment.find({
            doctorId: String(doctorId),
            date,
            status: 'upcoming'
        }).select('timeSlot');

        const bookedSet = new Set(booked.map(b => b.timeSlot));

        const slots = STANDARD_SLOTS.map(time => ({
            time,
            available: !bookedSet.has(time)
        }));

        res.json({ doctorId, date, slots });
    } catch (err) {
        console.error('Error fetching availability:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   POST /api/appointments
// @desc    Book a new appointment (creates notification reminder & grants selected document access)
router.post('/', auth, async (req, res) => {
    try {
        const { doctorId, doctorName, department, date, timeSlot, visitType, reason, notes, sharedDocumentIds } = req.body;

        if (!doctorId || !date || !timeSlot) {
            return res.status(400).json({ msg: 'Doctor, date, and time slot are required.' });
        }

        // Prevent double booking same doctor + date + timeSlot
        const conflict = await Appointment.findOne({
            doctorId: String(doctorId),
            date,
            timeSlot,
            status: 'upcoming'
        });

        if (conflict) {
            return res.status(400).json({ msg: `The ${timeSlot} slot on ${date} is already booked. Please select another slot.` });
        }

        // Resolve doctor info from DB if ObjectId
        let finalDoctorName = doctorName || 'Assigned Specialist';
        let finalDepartment = department || 'General Medicine & Internal Care';
        if (mongoose.Types.ObjectId.isValid(doctorId)) {
            const docUser = await User.findById(doctorId).select('firstName lastName domain');
            if (docUser) {
                finalDoctorName = `Dr. ${docUser.firstName} ${docUser.lastName}`;
                finalDepartment = docUser.domain || finalDepartment;
            }
        }

        const docIds = Array.isArray(sharedDocumentIds) ? sharedDocumentIds.map(String) : [];
        const today = new Date().toISOString().split('T')[0];

        const appointment = await Appointment.create({
            patientId: req.user.id,
            doctorId: String(doctorId),
            doctorName: finalDoctorName,
            department: finalDepartment,
            date,
            timeSlot,
            visitType: visitType || 'In-Person Consultation',
            reason: reason || '',
            notes: notes || '',
            sharedDocumentIds: docIds,
            status: 'upcoming',
            reminderSent: date === today
        });

        // Share selected medical documents with this specific doctor
        if (docIds.length > 0) {
            const history = await MedicalHistory.findOne({ patientId: req.user.id });
            if (history && Array.isArray(history.documents)) {
                let updated = false;
                history.documents.forEach(doc => {
                    if (docIds.includes(doc._id.toString())) {
                        if (!Array.isArray(doc.sharedWithDoctors)) doc.sharedWithDoctors = [];
                        if (!doc.sharedWithDoctors.includes(String(doctorId))) {
                            doc.sharedWithDoctors.push(String(doctorId));
                            updated = true;
                        }
                    }
                });
                if (updated) await history.save();
            }
        }

        // Create confirmation & reminder notification
        await Notification.create({
            userId: req.user.id,
            type: 'success',
            message: `Appointment booked with ${finalDoctorName} (${finalDepartment}) on ${date} at ${timeSlot}.`,
            reason: date === today ? 'Today — Please be ready on time.' : `${visitType || 'In-Person Consultation'}`
        });

        res.status(201).json(appointment);
    } catch (err) {
        console.error('Error booking appointment:', err.message);
        res.status(500).json({ msg: 'Server Error while booking appointment.' });
    }
});

// @route   PUT /api/appointments/:id
// @desc    Reschedule or update appointment status (upcoming/completed/cancelled)
router.put('/:id', auth, async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);
        if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

        if (appointment.patientId !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized' });
        }

        const { status, date, timeSlot, notes, visitType } = req.body;

        if (date && timeSlot && (date !== appointment.date || timeSlot !== appointment.timeSlot)) {
            const conflict = await Appointment.findOne({
                _id: { $ne: appointment._id },
                doctorId: appointment.doctorId,
                date,
                timeSlot,
                status: 'upcoming'
            });
            if (conflict) {
                return res.status(400).json({ msg: `The ${timeSlot} slot on ${date} is already booked.` });
            }
            appointment.date = date;
            appointment.timeSlot = timeSlot;
            appointment.reminderSent = false;

            await Notification.create({
                userId: req.user.id,
                type: 'info',
                message: `Appointment with ${appointment.doctorName} rescheduled to ${date} at ${timeSlot}.`
            });
        }

        if (status && ['upcoming', 'completed', 'cancelled'].includes(status)) {
            appointment.status = status;
            if (status === 'cancelled') {
                await Notification.create({
                    userId: req.user.id,
                    type: 'decline',
                    message: `Appointment with ${appointment.doctorName} on ${appointment.date} at ${appointment.timeSlot} was cancelled.`
                });
            } else if (status === 'completed') {
                await Notification.create({
                    userId: req.user.id,
                    type: 'success',
                    message: `Appointment with ${appointment.doctorName} marked as completed.`
                });
            }
        }

        if (notes !== undefined) appointment.notes = notes;
        if (visitType !== undefined) appointment.visitType = visitType;

        await appointment.save();
        res.json(appointment);
    } catch (err) {
        console.error('Error updating appointment:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

// @route   DELETE /api/appointments/:id
// @desc    Delete an appointment record
router.delete('/:id', auth, async (req, res) => {
    try {
        const appointment = await Appointment.findById(req.params.id);
        if (!appointment) return res.status(404).json({ msg: 'Appointment not found' });

        if (appointment.patientId !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized' });
        }

        await appointment.deleteOne();
        res.json({ msg: 'Appointment deleted' });
    } catch (err) {
        console.error('Error deleting appointment:', err.message);
        res.status(500).json({ msg: 'Server Error' });
    }
});

export default router;
