import mongoose from 'mongoose';

const allergySchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Medication', 'Food', 'Environmental', 'Other'], 
    default: 'Medication' 
  },
  severity: { 
    type: String, 
    enum: ['Mild', 'Moderate', 'Severe', 'Critical'], 
    default: 'Moderate' 
  },
  reaction: { type: String, default: '' },
  dateIdentified: { type: String, default: '' }
}, { timestamps: true });

const chronicConditionSchema = new mongoose.Schema({
  condition: { type: String, required: true },
  diagnosedYear: { type: String, default: '' },
  status: { 
    type: String, 
    enum: ['Active', 'Managed', 'In Remission', 'Resolved'], 
    default: 'Active' 
  },
  treatmentNotes: { type: String, default: '' }
}, { timestamps: true });

const medicationDailyLogSchema = new mongoose.Schema({
  date: { type: String, required: true }, // YYYY-MM-DD
  timeSlot: {
    type: String,
    enum: ['Morning', 'Afternoon', 'Evening', 'Night'],
    default: 'Morning'
  },
  dosageTaken: { type: String, default: '' },
  taken: { type: Boolean, default: true },
  note: { type: String, default: '' }
}, { timestamps: true });

const medicationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  dosage: { type: String, default: '' }, // e.g. "50mg"
  frequency: { type: String, default: '' }, // e.g. "Twice daily after meals"
  prescribedBy: { type: String, default: '' }, // Doctor name or department
  startDate: { type: String, default: '' },
  instructions: { type: String, default: '' },
  active: { type: Boolean, default: true },
  dailyLogs: [medicationDailyLogSchema]
}, { timestamps: true });

const surgerySchema = new mongoose.Schema({
  procedure: { type: String, required: true },
  hospital: { type: String, default: '' },
  date: { type: String, default: '' },
  surgeon: { type: String, default: '' },
  outcomeNotes: { type: String, default: '' }
}, { timestamps: true });

const vitalsEntrySchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  bloodPressureSys: { type: Number, default: null }, // e.g. 120
  bloodPressureDia: { type: Number, default: null }, // e.g. 80
  heartRate: { type: Number, default: null }, // BPM
  spO2: { type: Number, default: null }, // %
  bloodSugar: { type: Number, default: null }, // mg/dL
  temperature: { type: Number, default: null }, // Fahrenheit
  weight: { type: Number, default: null }, // kg
  recordedBy: { type: String, default: 'Patient' },
  note: { type: String, default: '' }
}, { timestamps: true });

const documentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Lab Report', 'Radiology / Scan', 'Prescription', 'Discharge Summary', 'Clinical Note', 'Other'], 
    default: 'Lab Report' 
  },
  fileUrl: { type: String, default: '' },
  originalName: { type: String, default: '' },
  mimeType: { type: String, default: '' },
  date: { type: Date, default: Date.now },
  notes: { type: String, default: '' },
  sharedWithDoctors: { type: [String], default: [] },
  shareWithAllConnected: { type: Boolean, default: false }
}, { timestamps: true });

const clinicalNoteSchema = new mongoose.Schema({
  doctorName: { type: String, default: 'Doctor' },
  doctorDepartment: { type: String, default: 'General' },
  date: { type: Date, default: Date.now },
  note: { type: String, required: true }
}, { timestamps: true });

const medicalHistorySchema = new mongoose.Schema({
  patientId: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  bloodGroup: {
    type: String,
    enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown', 'Not Specified'],
    default: 'Not Specified'
  },
  allergies: [allergySchema],
  chronicConditions: [chronicConditionSchema],
  currentMedications: [medicationSchema],
  pastSurgeries: [surgerySchema],
  vitalsHistory: [vitalsEntrySchema],
  documents: [documentSchema],
  clinicalNotes: [clinicalNoteSchema],
  emergencyContact: {
    name: { type: String, default: '' },
    relationship: { type: String, default: '' },
    phone: { type: String, default: '' }
  },
  lifestyle: {
    smokingStatus: { type: String, default: 'Non-Smoker' },
    alcoholConsumption: { type: String, default: 'None / Occasional' },
    activityLevel: { type: String, default: 'Moderate' },
    dietaryPreferences: { type: String, default: 'Standard' }
  }
}, {
  timestamps: true
});

export default mongoose.models.MedicalHistory || mongoose.model('MedicalHistory', medicalHistorySchema);

