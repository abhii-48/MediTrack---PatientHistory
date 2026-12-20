import mongoose from 'mongoose';

const DailyTestSchema = new mongoose.Schema({
    title: { type: String, required: true },
    category: {
        type: String,
        enum: ['Blood Test', 'Vital Check', 'Imaging / Scan', 'Lab Panel', 'Physical Assessment', 'Other'],
        default: 'Vital Check'
    },
    scheduledTime: { type: String, default: 'Morning' },
    notes: { type: String, default: '' },
    completed: { type: Boolean, default: false },
    resultValue: { type: String, default: '' }
}, { timestamps: true });

const DailyPainLogSchema = new mongoose.Schema({
    painLevel: { type: Number, required: true, min: 0, max: 10 },
    area: { type: String, default: 'General' },
    note: { type: String, default: '' },
    loggedAt: { type: Date, default: Date.now }
});

const DailyPlanSchema = new mongoose.Schema({
    patientId: {
        type: String,
        required: true,
        index: true
    },
    date: {
        type: String, // YYYY-MM-DD
        required: true
    },
    tests: [DailyTestSchema],
    painLogs: [DailyPainLogSchema]
}, {
    timestamps: true
});

DailyPlanSchema.index({ patientId: 1, date: 1 }, { unique: true });

export default mongoose.models.DailyPlan || mongoose.model('DailyPlan', DailyPlanSchema);
