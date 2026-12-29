import express from 'express';
import OpenAI from 'openai';
import auth from '../middleware/auth.js';
import MedicalHistory from '../models/MedicalHistory.js';
import User from '../models/User.js';

const router = express.Router();

// Construct the client only when a request arrives. This lets the rest of the
// API start even when the optional AI integration has not been configured.
const getOpenAIClient = () => {
    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) return null;
    return new OpenAI({ apiKey });
};

// @route   POST /api/ai/chat
// @desc    AI assistant - reads user's medical context and answers questions
// @access  Private
router.post('/chat', auth, async (req, res) => {
    const { message, conversationHistory = [] } = req.body;

    if (!message || !message.trim()) {
        return res.status(400).json({ msg: 'Message is required.' });
    }

    const openai = getOpenAIClient();
    if (!openai) {
        return res.status(503).json({
            msg: 'AI service is not configured.',
            reply: 'The AI assistant is unavailable because OPENAI_API_KEY is not configured on the server.'
        });
    }

    try {
        // Fetch user profile
        const user = await User.findById(req.user.id).select('-password');
        if (!user) return res.status(404).json({ msg: 'User not found.' });

        // Fetch medical history if patient
        let medicalContext = '';
        if (user.role === 'patient') {
            const history = await MedicalHistory.findOne({
                $or: [
                    { patientId: String(req.user.id) },
                    { patientId: user.patientId }
                ]
            });

            if (history) {
                const allergies = (history.allergies || [])
                    .map(a => `${a.name} (${a.severity} - ${a.reaction || 'reaction unspecified'})`)
                    .join(', ') || 'None listed';

                const conditions = (history.chronicConditions || [])
                    .map(c => `${c.condition} (${c.status}, diagnosed ${c.diagnosedYear || 'year unknown'})`)
                    .join(', ') || 'None listed';

                const medications = (history.currentMedications || [])
                    .filter(m => m.active)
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
- Height/Weight: ${user.height || 'N/A'} cm / ${user.weight || 'N/A'} kg
- Emergency Contact: ${history.emergencyContact?.name || 'N/A'} (${history.emergencyContact?.phone || 'N/A'})

ALLERGIES & DRUG SENSITIVITIES:
${allergies}

CHRONIC CONDITIONS:
${conditions}

ACTIVE MEDICATIONS & DOSAGES:
${medications}

PAST SURGERIES & PROCEDURES:
${surgeries}

LATEST VITALS (most recent log):
${vitalsText}

UPLOADED MEDICAL DOCUMENTS:
${documents}

CLINICAL NOTES FROM DOCTORS:
${(history.clinicalNotes || []).map(cn => `${cn.doctorName} (${cn.doctorDepartment}): ${cn.note}`).join('\n') || 'None'}
`;
            } else {
                medicalContext = `Patient: ${user.firstName} ${user.lastName} (ID: ${user.patientId || 'N/A'}). No medical history on file yet.`;
            }
        } else if (user.role === 'doctor') {
            medicalContext = `Doctor: Dr. ${user.firstName} ${user.lastName}, Department: ${user.domain || 'General Medicine'}, Doctor ID: ${user.doctorId || 'N/A'}.`;
        }

        // Build system prompt
        const systemPrompt = `You are MediTrack AI, an intelligent medical assistant embedded inside the MediTrack healthcare platform. You have access to the patient's complete medical profile shown below.

Your role:
1. Answer medical questions using the patient's actual medical data - reference their specific allergies, conditions, medications, vitals and uploaded reports
2. Analyze uploaded medical document notes and give clear, plain-language explanations
3. Identify potential drug interactions or allergy conflicts based on their profile
4. Provide guidance on medications, test results, recovery exercises, and symptoms
5. Flag abnormal vitals with simple explanations
6. ALWAYS remind patients to consult their appointed doctor for final decisions

Rules:
- Be warm, clear and concise - no medical jargon without explanation
- Always reference the patient's actual data when answering - e.g., "Based on your Metformin prescription..." or "Given your penicillin allergy..."
- If a question is outside medical scope, politely redirect
- Never prescribe or override a doctor's existing prescription
- For emergencies, always say to call emergency services immediately

${medicalContext}`;

        // Build messages array for multi-turn conversation
        const history = Array.isArray(conversationHistory)
            ? conversationHistory
                .filter(item => ['user', 'assistant'].includes(item?.role) && typeof item?.content === 'string')
                .slice(-10)
            : [];

        const messages = [
            { role: 'system', content: systemPrompt },
            ...history,
            { role: 'user', content: message }
        ];

        const completion = await openai.chat.completions.create({
            model: 'gpt-4o-mini',
            messages,
            max_tokens: 600,
            temperature: 0.4,
        });

        const reply = completion.choices[0]?.message?.content || "I'm having trouble processing that right now. Please try again.";

        res.json({
            reply,
            usage: completion.usage
        });

    } catch (err) {
        console.error('AI Route Error:', err);

        if (err?.status === 401 || err?.code === 'invalid_api_key') {
            return res.status(503).json({
                msg: 'AI service is not configured. Please add your OpenAI API key.',
                reply: 'The AI provider rejected its server credentials. Please check OPENAI_API_KEY in backend/.env.'
            });
        }

        if (err?.status === 429) {
            return res.status(503).json({
                msg: 'AI service is temporarily unavailable.',
                reply: 'The AI service is busy or its usage limit has been reached. Please try again later.'
            });
        }

        res.status(500).json({
            msg: 'AI service error.',
            reply: 'Sorry, I encountered an error. Please try again shortly.'
        });
    }
});

export default router;
