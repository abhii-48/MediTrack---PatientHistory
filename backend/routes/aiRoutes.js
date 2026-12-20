import express from 'express';
import OpenAI from 'openai';
import auth from '../middleware/auth.js';
import MedicalHistory from '../models/MedicalHistory.js';
import User from '../models/User.js';
import Appointment from '../models/Appointment.js';
import DailyPlan from '../models/DailyPlan.js';

const router = express.Router();

const openai = process.env.OPENAI_API_KEY
    ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
    : null;

const classifyBP = (sys, dia) => {
    if (!sys || !dia) return 'Not recorded';
    if (sys >= 140 || dia >= 90) return 'High (Stage 2) — consult your doctor soon';
    if (sys >= 130 || dia >= 80) return 'Elevated / Stage 1 — monitor regularly';
    if (sys >= 120 && dia < 80) return 'Slightly elevated — maintain low sodium & activity';
    if (sys < 90 || dia < 60) return 'Low — stay hydrated and monitor for dizziness';
    return 'Normal and healthy';
};

const classifySpO2 = (spo2) => {
    if (!spo2) return 'Not recorded';
    if (spo2 >= 95) return 'Normal oxygen level';
    if (spo2 >= 92) return 'Borderline — monitor closely and consult your doctor';
    return 'Low — seek prompt medical attention';
};

const classifyHR = (hr) => {
    if (!hr) return 'Not recorded';
    if (hr < 60) return 'Lower than typical resting range (normal for athletes; otherwise check with doctor)';
    if (hr <= 100) return 'Normal resting heart rate';
    return 'Elevated — rest, hydrate, and consult your doctor if persistent';
};

const buildSmartLocalReply = ({ message, user, history, appointments, dailyPlan }) => {
    const q = message.toLowerCase();
    const name = user.firstName || 'there';

    const allergies = history?.allergies || [];
    const conditions = history?.chronicConditions || [];
    const meds = (history?.currentMedications || []).filter(m => m.active !== false);
    const surgeries = history?.pastSurgeries || [];
    const vitals = history?.vitalsHistory || [];
    const latestVital = vitals[0];
    const documents = history?.documents || [];
    const clinicalNotes = history?.clinicalNotes || [];
    const upcomingAppts = (appointments || []).filter(a => a.status === 'upcoming');
    const todayStr = new Date().toISOString().split('T')[0];

    // 1. Emergency detection
    if (/(chest pain|can't breathe|cannot breathe|shortness of breath|stroke|faint|unconscious|severe bleeding|heart attack|emergency)/.test(q)) {
        return `🚨 Important Safety Notice, ${name}:\nIf you are experiencing severe symptoms such as chest pain, difficulty breathing, sudden numbness/weakness, fainting, or uncontrolled bleeding, please call emergency services immediately (or go to the nearest ER).\n\nDo not wait for an online reply. Once safe, also alert your emergency contact: ${history?.emergencyContact?.name || 'your listed contact'} (${history?.emergencyContact?.phone || 'update in My Profile'}).`;
    }

    // 2. Greeting / help
    if (/^(hi|hello|hey|good morning|good evening|good afternoon|hlo|yo|help|what can you do)\b/.test(q) && q.length < 40) {
        return `Hi ${name}! I'm MediTrack AI 🌿\nI can help you right now using your real MediTrack profile:\n• Vitals & Blood Pressure ("Explain my latest vitals")\n• Medications & Allergy Checks ("Are any of my medications conflicting?")\n• Uploaded Reports ("What does my latest lab report mean?")\n• Upcoming Appointments & Daily Plans ("What are my plans today?")\n• Pain & Recovery tips ("How is my recovery going?")\n\nWhat would you like to check?`;
    }

    // 3. Doctor role basic reply
    if (user.role === 'doctor') {
        return `Hello Dr. ${user.lastName}! You're logged into the ${user.domain || 'Medical Specialist'} department.\nYou can manage active patient requests, review shared past medical documents (PDF/JPG/DOCX), monitor patient daily medication dosages, and append consultation notes from each Patient Workspace.`;
    }

    // 4. Appointments & reminders
    if (/(appointment|book|visit|schedule|doctor visit|reminder)/.test(q)) {
        if (upcomingAppts.length === 0) {
            return `Hi ${name}, you don't have any upcoming appointments scheduled right now.\n\nYou can book one anytime from Profile Menu → Appointments → Get Appointment (Book), choose a specialist across 14+ departments, pick an open slot, and share your past reports directly with that doctor.`;
        }
        const list = upcomingAppts.slice(0, 4).map(a => `• ${a.date} at ${a.timeSlot} — ${a.doctorName} (${a.department}, ${a.visitType})`).join('\n');
        return `Here are your upcoming appointments, ${name}:\n${list}\n\nYou'll see reminders in your Daily Plans page and Notification bell. Always bring or share your latest lab reports before the visit!`;
    }

    // 5. Daily plans / tasks / tests / exercises
    if (/(daily plan|today|exercise|test|todo|to-do|routine|task)/.test(q)) {
        const medsToday = meds.map(m => {
            const done = (m.dailyLogs || []).some(l => l.date === todayStr && l.taken);
            return `• ${m.name} (${m.dosage || 'standard dose'}) — ${done ? '✅ Taken today' : '⏳ Pending today'}`;
        }).join('\n') || '• No active medications scheduled';

        const testsToday = (dailyPlan?.tests || []).map(t => `• ${t.title} (${t.scheduledTime}) — ${t.completed ? '✅ Done' : '⏳ Pending'}`).join('\n') || '• No tests scheduled today';

        const todayAppts = upcomingAppts.filter(a => a.date === todayStr);
        const apptLine = todayAppts.length > 0
            ? todayAppts.map(a => `• ${a.timeSlot} with ${a.doctorName} (${a.department})`).join('\n')
            : '• No appointments scheduled for today';

        return `Here is your Daily Plan summary for ${todayStr}, ${name}:\n\n💊 Medicines:\n${medsToday}\n\n🧪 Tests & Checks:\n${testsToday}\n\n📅 Appointments Today:\n${apptLine}\n\nOpen Profile Menu → Daily Plans to mark items completed and earn recovery points!`;
    }

    // 6. Vitals / Blood Pressure / Heart Rate / SpO2 / Blood Sugar
    if (/(vital|blood pressure|\bbp\b|heart rate|pulse|spo2|oxygen|sugar|glucose|temp|temperature|weight)/.test(q)) {
        if (!latestVital) {
            return `I don't see any vitals logged in your profile yet, ${name}.\nGo to Medical History → Log Vitals to enter your blood pressure, heart rate, SpO2, blood sugar, temperature, and weight. I'll analyze them for you right away!`;
        }
        const bpStr = (latestVital.bloodPressureSys && latestVital.bloodPressureDia)
            ? `${latestVital.bloodPressureSys}/${latestVital.bloodPressureDia} mmHg — ${classifyBP(latestVital.bloodPressureSys, latestVital.bloodPressureDia)}`
            : 'Not recorded';
        const hrStr = latestVital.heartRate ? `${latestVital.heartRate} bpm — ${classifyHR(latestVital.heartRate)}` : 'Not recorded';
        const spo2Str = latestVital.spO2 ? `${latestVital.spO2}% — ${classifySpO2(latestVital.spO2)}` : 'Not recorded';
        const sugarStr = latestVital.bloodSugar
            ? `${latestVital.bloodSugar} mg/dL — ${latestVital.bloodSugar < 100 ? 'Normal fasting range' : latestVital.bloodSugar < 126 ? 'Prediabetes/slightly elevated range — monitor' : 'High — consult your doctor'}`
            : 'Not recorded';

        return `Here is an overview of your latest logged vitals (${new Date(latestVital.date).toLocaleDateString()}), ${name}:\n\n• Blood Pressure: ${bpStr}\n• Heart Rate: ${hrStr}\n• Oxygen (SpO2): ${spo2Str}\n• Blood Sugar: ${sugarStr}${latestVital.temperature ? `\n• Temperature: ${latestVital.temperature}°F` : ''}${latestVital.weight ? `\n• Weight: ${latestVital.weight} kg` : ''}\n${latestVital.note ? `\nNote recorded: "${latestVital.note}"` : ''}\n\nAlways review persistent abnormal readings with your appointed doctor.`;
    }

    // 7. Medication conflicts, allergies, dosages, side effects
    if (/(medication|medicine|drug|pill|tablet|dose|dosage|conflict|interaction|allergy|allergies|side effect|prescription)/.test(q)) {
        const medList = meds.length > 0
            ? meds.map(m => `• ${m.name} (${m.dosage || 'dose N/A'}) — ${m.frequency || 'Daily'}${m.prescribedBy ? ` [${m.prescribedBy}]` : ''}`).join('\n')
            : '• No active medications listed.';

        const allergyList = allergies.length > 0
            ? allergies.map(a => `• ${a.name} (${a.severity} — ${a.reaction || 'reaction unspecified'})`).join('\n')
            : '• No allergies listed.';

        // Simple conflict check between listed allergies and medication names
        const conflicts = [];
        for (const m of meds) {
            for (const a of allergies) {
                if (m.name.toLowerCase().includes(a.name.toLowerCase()) || a.name.toLowerCase().includes(m.name.toLowerCase())) {
                    conflicts.push(`⚠️ ${m.name} may match your listed allergy: ${a.name}`);
                }
            }
        }
        const conflictSection = conflicts.length > 0
            ? `\nPotential Allergy Alerts:\n${conflicts.join('\n')}`
            : `\n✅ No direct name overlap found between your active medications and listed allergies.`;

        const sideEffectNote = /(side effect)/.test(q)
            ? `\n\nWhat to watch for: Monitor for dizziness, rash/hives, stomach upset, unusual fatigue, or sudden changes in blood pressure/heart rate. Never stop a prescribed medicine abruptly without checking with your doctor.`
            : `\n\nYou can update today's dosage intake anytime in Daily Plans or Medical History → Daily Medications & Dosage.`;

        return `Based on your MediTrack profile, ${name}:\n\n💊 Active Medications:\n${medList}\n\n⚠️ Known Allergies:\n${allergyList}${conflictSection}${sideEffectNote}\n\nPlease confirm any dosage changes or interaction questions with your prescribing physician.`;
    }

    // 8. Lab reports / documents / scans
    if (/(report|document|lab|scan|mri|x-ray|xray|blood panel|pdf|file|result|upload)/.test(q)) {
        if (documents.length === 0) {
            return `You haven't uploaded any medical reports yet, ${name}.\nGo to Medical History → Upload Medical File to add PDF, JPG, JPEG, or DOCX reports and choose which appointed doctors can view them.`;
        }
        const docSummary = documents.slice(0, 5).map(d =>
            `• ${d.title} (${d.category}, ${new Date(d.date).toLocaleDateString()})${d.notes ? `\n  Summary: ${d.notes}` : ''}`
        ).join('\n');
        return `Here are your uploaded medical documents, ${name}:\n\n${docSummary}\n\nTo share specific reports with a doctor, open Medical History → Medical Reports & Uploads and click "Access", or select them while booking an appointment. Always ask your specialist for a formal clinical interpretation.`;
    }

    // 9. Recovery / pain / surgeries / chronic conditions / clinical notes
    if (/(pain|recover|recovery|surgery|surgeries|condition|chronic|note|doctor suggestion|advice|symptom|profile|summary)/.test(q)) {
        const condText = conditions.length > 0
            ? conditions.map(c => `• ${c.condition} (${c.status})`).join('\n')
            : '• None recorded';
        const surgText = surgeries.length > 0
            ? surgeries.map(s => `• ${s.procedure} (${s.date || 'date N/A'})`).join('\n')
            : '• None recorded';
        const notesText = clinicalNotes.length > 0
            ? clinicalNotes.slice(0, 3).map(cn => `• ${cn.doctorName}: "${cn.note}"`).join('\n')
            : '• No consultation notes added yet';
        const painLogs = dailyPlan?.painLogs || [];
        const latestPainText = painLogs.length > 0
            ? `${painLogs[0].painLevel}/10 (${painLogs[0].area || 'General'})`
            : 'Not logged today — update in Recovery Details';

        return `Here is your health & recovery snapshot, ${name}:\n\n• Blood Group: ${history?.bloodGroup || 'Not specified'}\n• Latest Pain Check-In: ${latestPainText}\n\nChronic Conditions:\n${condText}\n\nPast Surgeries:\n${surgText}\n\nLatest Doctor Suggestions:\n${notesText}\n\nOpen Profile Menu → Recovery Details to log your pain level, view charts, and track your recovery points. Consult your doctor if symptoms worsen.`;
    }

    // 10. Helpful general fallback referencing profile
    return `Thanks for asking, ${name}! Based on your MediTrack profile (Blood Group: ${history?.bloodGroup || 'Not specified'}, ${meds.length} active medicine(s), ${allergies.length} listed allerg(ies), ${documents.length} uploaded report(s)):\n\nI can give you instant details on:\n• "Explain my latest vitals"\n• "Are any of my medications conflicting?"\n• "What does my latest lab report mean?"\n• "What are my daily plans today?"\n• "Show my upcoming appointments"\n• "How is my recovery going?"\n\nFor specific diagnoses or prescription changes, please consult your appointed specialist via MediTrack Appointments or Chat.`;
};

// @route   POST /api/ai/chat
// @desc    AI assistant - reads user's medical context and answers questions (with smart fallback)
// @access  Private
router.post('/chat', auth, async (req, res) => {
    const { message, conversationHistory = [] } = req.body;

    if (!message || !message.trim()) {
        return res.status(400).json({ msg: 'Message is required.', reply: 'Please enter a message.' });
    }

    let user = null;
    let history = null;
    let appointments = [];
    let dailyPlan = null;

    try {
        user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ msg: 'User not found.', reply: 'User account not found.' });

        const todayStr = new Date().toISOString().split('T')[0];

        if (user.role === 'patient') {
            [history, appointments, dailyPlan] = await Promise.all([
                MedicalHistory.findOne({
                    $or: [
                        { patientId: String(req.user.id) },
                        { patientId: user.patientId }
                    ]
                }),
                Appointment.find({ patientId: String(req.user.id) }).sort({ date: 1, timeSlot: 1 }),
                DailyPlan.findOne({ patientId: String(req.user.id), date: todayStr })
            ]);
        }

        // Try OpenAI first if key is present
        if (openai && process.env.OPENAI_API_KEY) {
            try {
                let medicalContext = '';
                if (user.role === 'patient' && history) {
                    const allergies = (history.allergies || [])
                        .map(a => `${a.name} (${a.severity} - ${a.reaction || 'reaction unspecified'})`)
                        .join(', ') || 'None listed';
                    const conditions = (history.chronicConditions || [])
                        .map(c => `${c.condition} (${c.status}, diagnosed ${c.diagnosedYear || 'year unknown'})`)
                        .join(', ') || 'None listed';
                    const medications = (history.currentMedications || [])
                        .filter(m => m.active !== false)
                        .map(m => `${m.name} ${m.dosage} - ${m.frequency} (prescribed by ${m.prescribedBy || 'physician'})`)
                        .join(', ') || 'None listed';
                    const surgeries = (history.pastSurgeries || [])
                        .map(s => `${s.procedure} at ${s.hospital || 'hospital'} in ${s.date || 'unknown date'}`)
                        .join(', ') || 'None listed';
                    const latestVitals = history.vitalsHistory?.[0];
                    const vitalsText = latestVitals
                        ? `BP: ${latestVitals.bloodPressureSys}/${latestVitals.bloodPressureDia} mmHg, HR: ${latestVitals.heartRate} bpm, SpO2: ${latestVitals.spO2}%, Blood Sugar: ${latestVitals.bloodSugar} mg/dL, Temp: ${latestVitals.temperature}°F, Weight: ${latestVitals.weight} kg`
                        : 'No recent vitals logged';
                    const documents = (history.documents || [])
                        .map(d => `${d.title} (${d.category}) - ${d.notes || 'no notes'}`)
                        .join('\n') || 'No documents uploaded';

                    medicalContext = `
PATIENT MEDICAL PROFILE:
- Name: ${user.firstName} ${user.lastName}
- Patient ID: ${user.patientId || 'N/A'}
- Blood Group: ${history.bloodGroup || 'Not recorded'}
- Age/Gender: ${user.age || 'N/A'} / ${user.gender || 'N/A'}
ALLERGIES: ${allergies}
CHRONIC CONDITIONS: ${conditions}
ACTIVE MEDICATIONS: ${medications}
PAST SURGERIES: ${surgeries}
LATEST VITALS: ${vitalsText}
DOCUMENTS: ${documents}
CLINICAL NOTES: ${(history.clinicalNotes || []).map(cn => `${cn.doctorName}: ${cn.note}`).join('\n') || 'None'}
UPCOMING APPOINTMENTS: ${appointments.filter(a => a.status === 'upcoming').map(a => `${a.date} ${a.timeSlot} with ${a.doctorName}`).join('; ') || 'None'}`;
                } else {
                    medicalContext = `User: ${user.firstName} ${user.lastName} (${user.role}).`;
                }

                const systemPrompt = `You are MediTrack AI, a helpful medical assistant embedded inside MediTrack. Use the patient's actual data below. Always remind patients to consult their doctor for final decisions.\n${medicalContext}`;

                const completion = await openai.chat.completions.create({
                    model: 'gpt-4o-mini',
                    messages: [
                        { role: 'system', content: systemPrompt },
                        ...conversationHistory.slice(-10).map(m => ({ role: m.role, content: m.content })),
                        { role: 'user', content: message }
                    ],
                    max_tokens: 600,
                    temperature: 0.4,
                });

                const reply = completion.choices[0]?.message?.content;
                if (reply) {
                    return res.json({ reply, source: 'openai', usage: completion.usage });
                }
            } catch (openAiErr) {
                console.warn('OpenAI unavailable, using MediTrack smart local assistant:', openAiErr?.code || openAiErr?.status || openAiErr?.message);
            }
        }

        // Smart profile-aware fallback so chatbot ALWAYS responds helpfully
        const smartReply = buildSmartLocalReply({ message, user, history, appointments, dailyPlan });
        return res.json({ reply: smartReply, source: 'meditrack-assistant' });
    } catch (err) {
        console.error('AI Route Error:', err);
        return res.status(500).json({
            msg: 'AI service error.',
            reply: 'Sorry, I ran into a temporary issue reading your profile. Please try again in a moment.'
        });
    }
});

export default router;
