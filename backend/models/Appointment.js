import mongoose from 'mongoose';

const AppointmentSchema = new mongoose.Schema({
    patientId: {
        type: String,
        required: true,
        index: true
    },
    doctorId: {
        type: String,
        required: true
    },
    doctorName: {
        type: String,
        required: true
    },
    department: {
        type: String,
        required: true
    },
    date: {
        type: String, // YYYY-MM-DD
        required: true
    },
    timeSlot: {
        type: String, // e.g. "10:00 AM"
        required: true
    },
    visitType: {
        type: String,
        enum: ['In-Person Consultation', 'Video Consultation', 'Follow-Up Visit', 'Lab Review'],
        default: 'In-Person Consultation'
    },
    reason: {
        type: String,
        default: ''
    },
    notes: {
        type: String,
        default: ''
    },
    sharedDocumentIds: {
        type: [String],
        default: []
    },
    status: {
        type: String,
        enum: ['upcoming', 'completed', 'cancelled'],
        default: 'upcoming'
    },
    reminderSent: {
        type: Boolean,
        default: false
    }
}, {
    timestamps: true
});

AppointmentSchema.index({ patientId: 1, date: 1, status: 1 });

export default mongoose.models.Appointment || mongoose.model('Appointment', AppointmentSchema);
