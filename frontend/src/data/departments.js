export const DEPARTMENTS = [
    {
        id: 'Cardiology',
        name: 'Cardiology',
        shortDesc: 'Heart, blood pressure & cardiovascular rehabilitation',
        icon: 'HeartPulse',
        badgeColor: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-200 dark:border-rose-900',
        accentColor: 'from-rose-500 to-red-600',
        keywords: ['heart', 'chest', 'bp', 'cardio', 'blood pressure', 'palpitation', 'cholesterol', 'angina', 'cardiac'],
        specialties: ['Post-Infarct Rehab', 'Hypertension Management', 'Arrhythmia Care', 'Preventive Cardiology']
    },
    {
        id: 'Neurology',
        name: 'Neurology',
        shortDesc: 'Brain, stroke recovery, spine & neurological care',
        icon: 'Brain',
        badgeColor: 'bg-purple-50 text-purple-700 dark:bg-purple-950/40 dark:text-purple-300 border-purple-200 dark:border-purple-900',
        accentColor: 'from-purple-500 to-indigo-600',
        keywords: ['stroke', 'headache', 'migraine', 'nerve', 'numbness', 'tremor', 'seizure', 'parkinson', 'neuropathy'],
        specialties: ['Stroke Neuro-Rehab', 'Peripheral Neuropathy', 'Migraine Care', 'Motor Restoration']
    },
    {
        id: 'Orthopedics & Joint Care',
        name: 'Orthopedics & Joint Care',
        shortDesc: 'Bone fractures, joints, arthritis & spinal health',
        icon: 'Bone',
        badgeColor: 'bg-blue-50 text-blue-700 dark:bg-blue-950/40 dark:text-blue-300 border-blue-200 dark:border-blue-900',
        accentColor: 'from-blue-500 to-cyan-600',
        keywords: ['knee', 'fracture', 'bone', 'joint', 'hip', 'spine', 'shoulder', 'ligament', 'meniscus', 'acl'],
        specialties: ['Joint Replacement Rehab', 'Fracture Healing', 'Spinal Mobility', 'Cartilage Restoration']
    },
    {
        id: 'Physiotherapy & Rehabilitation',
        name: 'Physiotherapy & Rehabilitation',
        shortDesc: 'Physical mobility, post-op recovery & movement therapy',
        icon: 'Activity',
        badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900',
        accentColor: 'from-emerald-500 to-teal-600',
        keywords: ['back', 'neck', 'physio', 'posture', 'stiffness', 'mobility', 'gait', 'flexibility', 'sciatica'],
        specialties: ['Musculoskeletal Physio', 'Post-Surgical Mobilization', 'Posture Correction', 'Lumbar Spine Rehab']
    },
    {
        id: 'Sports Medicine & Athletics',
        name: 'Sports Medicine & Athletics',
        shortDesc: 'Athletic injury management, sprains & performance recovery',
        icon: 'Flame',
        badgeColor: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border-amber-200 dark:border-amber-900',
        accentColor: 'from-amber-500 to-orange-600',
        keywords: ['sports', 'muscle', 'sprain', 'tear', 'tendon', 'athlete', 'hamstring', 'runner', 'strain'],
        specialties: ['Rotator Cuff Rehab', 'ACL Return-to-Play', 'Tendonitis Therapy', 'Kinetic Chain Recovery']
    },
    {
        id: 'Pulmonology & Respiratory Care',
        name: 'Pulmonology & Respiratory Care',
        shortDesc: 'Lung health, post-COVID respiratory recovery & asthma',
        icon: 'Wind',
        badgeColor: 'bg-cyan-50 text-cyan-700 dark:bg-cyan-950/40 dark:text-cyan-300 border-cyan-200 dark:border-cyan-900',
        accentColor: 'from-cyan-500 to-sky-600',
        keywords: ['lung', 'breath', 'breathing', 'cough', 'asthma', 'copd', 'covid', 'oxygen', 'respiratory', 'shortness of breath'],
        specialties: ['Pulmonary Rehab', 'Breathing Conditioning', 'Asthma Control', 'Post-Viral Lung Recovery']
    },
    {
        id: 'Rheumatology & Arthritis',
        name: 'Rheumatology & Arthritis',
        shortDesc: 'Autoimmune joint inflammation, lupus & chronic pain',
        icon: 'ShieldAlert',
        badgeColor: 'bg-orange-50 text-orange-700 dark:bg-orange-950/40 dark:text-orange-300 border-orange-200 dark:border-orange-900',
        accentColor: 'from-orange-500 to-rose-600',
        keywords: ['arthritis', 'rheumatoid', 'swelling', 'lupus', 'inflammation', 'gout', 'fibromyalgia'],
        specialties: ['Rheumatoid Arthritis Rehab', 'Lupus Joint Care', 'Inflammation Tracking', 'Gentle Hydrotherapy']
    },
    {
        id: 'General Medicine & Internal Care',
        name: 'General Medicine & Internal Care',
        shortDesc: 'Comprehensive primary care, chronic illness & wellness',
        icon: 'Stethoscope',
        badgeColor: 'bg-slate-50 text-slate-700 dark:bg-slate-800 dark:text-slate-200 border-slate-200 dark:border-slate-700',
        accentColor: 'from-slate-600 to-slate-800',
        keywords: ['fever', 'fatigue', 'weakness', 'general', 'infection', 'checkup', 'flu', 'unwell'],
        specialties: ['Comprehensive Health Review', 'Preventive Screening', 'Post-Illness Convalescence']
    },
    {
        id: 'Endocrinology & Diabetes Care',
        name: 'Endocrinology & Diabetes Care',
        shortDesc: 'Blood sugar, thyroid balance & metabolic conditioning',
        icon: 'Droplet',
        badgeColor: 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300 border-indigo-200 dark:border-indigo-900',
        accentColor: 'from-indigo-500 to-violet-600',
        keywords: ['sugar', 'diabetes', 'glucose', 'insulin', 'thyroid', 'hormone', 'weight gain', 'metabolism'],
        specialties: ['Diabetic Neuropathy Prevention', 'Glucose Stability Exercise', 'Thyroid Energy Recovery']
    },
    {
        id: 'Pain Management & Palliative Care',
        name: 'Pain Management & Palliative Care',
        shortDesc: 'Chronic pain mitigation, nerve relief & palliative support',
        icon: 'Crosshair',
        badgeColor: 'bg-red-50 text-red-700 dark:bg-red-950/40 dark:text-red-300 border-red-200 dark:border-red-900',
        accentColor: 'from-red-500 to-pink-600',
        keywords: ['pain', 'chronic', 'sciatica', 'nerve pain', 'ache', 'burning', 'fibro', 'severe pain'],
        specialties: ['Multimodal Pain Therapy', 'Nerve Desensitization', 'Non-Opioid Pain Protocols']
    },
    {
        id: 'Psychology & Behavioral Health',
        name: 'Psychology & Behavioral Health',
        shortDesc: 'Mental wellness, recovery anxiety & cognitive support',
        icon: 'Smile',
        badgeColor: 'bg-teal-50 text-teal-700 dark:bg-teal-950/40 dark:text-teal-300 border-teal-200 dark:border-teal-900',
        accentColor: 'from-teal-500 to-emerald-600',
        keywords: ['anxiety', 'stress', 'depression', 'mental', 'trauma', 'panic', 'sleep', 'insomnia', 'mood'],
        specialties: ['Chronic Pain Psychology', 'Post-Injury Coping', 'Sleep Conditioning', 'Mindfulness Therapy']
    },
    {
        id: 'Geriatric Care & Elder Health',
        name: 'Geriatric Care & Elder Health',
        shortDesc: 'Senior mobility, osteoporosis, fall prevention & vitality',
        icon: 'Users',
        badgeColor: 'bg-lime-50 text-lime-700 dark:bg-lime-950/40 dark:text-lime-300 border-lime-200 dark:border-lime-900',
        accentColor: 'from-lime-600 to-green-700',
        keywords: ['age', 'elder', 'senior', 'fall', 'balance', 'osteoporosis', 'dementia', 'frailty'],
        specialties: ['Fall Risk Reduction', 'Senior Balance Training', 'Osteoporosis Bone Strength']
    },
    {
        id: 'Occupational & Ergonomic Therapy',
        name: 'Occupational & Ergonomic Therapy',
        shortDesc: 'Workplace ergonomics, hand therapy & daily independence',
        icon: 'Briefcase',
        badgeColor: 'bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300 border-sky-200 dark:border-sky-900',
        accentColor: 'from-sky-500 to-blue-600',
        keywords: ['ergonomic', 'wrist', 'carpal', 'workplace', 'typing', 'hand', 'fine motor', 'desk'],
        specialties: ['Carpal Tunnel Rehab', 'Desk Posture Optimization', 'Fine Motor Recovery']
    },
    {
        id: 'Nutrition & Clinical Dietetics',
        name: 'Nutrition & Clinical Dietetics',
        shortDesc: 'Medical nutrition, healing diets & metabolic recovery',
        icon: 'Apple',
        badgeColor: 'bg-green-50 text-green-700 dark:bg-green-950/40 dark:text-green-300 border-green-200 dark:border-green-900',
        accentColor: 'from-green-500 to-emerald-600',
        keywords: ['diet', 'nutrition', 'weight', 'meal', 'gut', 'digestion', 'deficiency', 'vitamin'],
        specialties: ['Post-Op Tissue Healing Diets', 'Anti-Inflammatory Nutrition', 'Metabolic Optimization']
    }
];

// Problem/symptom keyword mapping
export const PROBLEM_DEPARTMENT_MAP = {
    // Cardiology
    'heart': 'Cardiology',
    'chest': 'Cardiology',
    'bp': 'Cardiology',
    'blood pressure': 'Cardiology',
    'hypertension': 'Cardiology',
    'palpitations': 'Cardiology',
    'cardiac': 'Cardiology',

    // Neurology
    'headache': 'Neurology',
    'migraine': 'Neurology',
    'stroke': 'Neurology',
    'numbness': 'Neurology',
    'tingling': 'Neurology',
    'tremor': 'Neurology',
    'paralysis': 'Neurology',

    // Orthopedics
    'knee': 'Orthopedics & Joint Care',
    'fracture': 'Orthopedics & Joint Care',
    'bone': 'Orthopedics & Joint Care',
    'joint': 'Orthopedics & Joint Care',
    'hip': 'Orthopedics & Joint Care',
    'acl': 'Orthopedics & Joint Care',
    'meniscus': 'Orthopedics & Joint Care',
    'ligament': 'Orthopedics & Joint Care',

    // Physiotherapy
    'back': 'Physiotherapy & Rehabilitation',
    'neck': 'Physiotherapy & Rehabilitation',
    'posture': 'Physiotherapy & Rehabilitation',
    'stiffness': 'Physiotherapy & Rehabilitation',
    'sciatica': 'Physiotherapy & Rehabilitation',
    'mobility': 'Physiotherapy & Rehabilitation',

    // Sports Medicine
    'muscle': 'Sports Medicine & Athletics',
    'sprain': 'Sports Medicine & Athletics',
    'sports': 'Sports Medicine & Athletics',
    'athlete': 'Sports Medicine & Athletics',
    'hamstring': 'Sports Medicine & Athletics',
    'tendonitis': 'Sports Medicine & Athletics',

    // Pulmonology
    'breath': 'Pulmonology & Respiratory Care',
    'breathing': 'Pulmonology & Respiratory Care',
    'lungs': 'Pulmonology & Respiratory Care',
    'asthma': 'Pulmonology & Respiratory Care',
    'cough': 'Pulmonology & Respiratory Care',
    'oxygen': 'Pulmonology & Respiratory Care',

    // Rheumatology
    'arthritis': 'Rheumatology & Arthritis',
    'rheumatoid': 'Rheumatology & Arthritis',
    'swelling': 'Rheumatology & Arthritis',
    'lupus': 'Rheumatology & Arthritis',
    'gout': 'Rheumatology & Arthritis',

    // General Pain
    'pain': 'Pain Management & Palliative Care',
    'chronic pain': 'Pain Management & Palliative Care',

    // Mental health
    'anxiety': 'Psychology & Behavioral Health',
    'stress': 'Psychology & Behavioral Health',
    'depression': 'Psychology & Behavioral Health',
    'insomnia': 'Psychology & Behavioral Health',

    // Age / Geriatric
    'age': 'Geriatric Care & Elder Health',
    'elder': 'Geriatric Care & Elder Health',
    'balance': 'Geriatric Care & Elder Health',
    'fall': 'Geriatric Care & Elder Health',

    // Diabetes / Endo
    'diabetes': 'Endocrinology & Diabetes Care',
    'sugar': 'Endocrinology & Diabetes Care',
    'thyroid': 'Endocrinology & Diabetes Care',

    // Occupational
    'wrist': 'Occupational & Ergonomic Therapy',
    'carpal': 'Occupational & Ergonomic Therapy',
    'ergonomic': 'Occupational & Ergonomic Therapy'
};

// Fallback curated specialist catalog when database has limited entries
export const CURATED_SPECIALISTS = [
    {
        _id: 'doc-cardio-1',
        firstName: 'Elena',
        lastName: 'Vance',
        domain: 'Cardiology',
        doctorId: 'MT-D-102941',
        experience: '14+ Years',
        patientsTreated: '1,200+',
        successRate: '98.5%',
        availabilityStatus: 'Available',
        rating: 4.9,
        about: 'Senior Consultant in Cardiovascular Rehabilitation and Preventive Cardiology. Focuses on safe post-infarction aerobic conditioning and hypertension control.'
    },
    {
        _id: 'doc-neuro-1',
        firstName: 'Marcus',
        lastName: 'Alvarez',
        domain: 'Neurology',
        doctorId: 'MT-D-304912',
        experience: '16+ Years',
        patientsTreated: '950+',
        successRate: '97.8%',
        availabilityStatus: 'Available',
        rating: 4.9,
        about: 'Specializes in neuro-restorative therapy, stroke recovery pathways, and neuromuscular rehabilitation protocols with evidence-based sensory re-education.'
    },
    {
        _id: 'doc-ortho-1',
        firstName: 'Sarah',
        lastName: 'Kaufman',
        domain: 'Orthopedics & Joint Care',
        doctorId: 'MT-D-491023',
        experience: '12+ Years',
        patientsTreated: '1,500+',
        successRate: '99.1%',
        availabilityStatus: 'Available',
        rating: 5.0,
        about: 'Fellowship-trained Orthopedic Specialist in joint replacement recovery, complex cartilage preservation, and accelerated ACL recovery programs.'
    },
    {
        _id: 'doc-physio-1',
        firstName: 'David',
        lastName: 'Reynolds',
        domain: 'Physiotherapy & Rehabilitation',
        doctorId: 'MT-D-582910',
        experience: '10+ Years',
        patientsTreated: '2,000+',
        successRate: '98.2%',
        availabilityStatus: 'Available',
        rating: 4.8,
        about: 'Chief Physical Therapist focusing on mechanical lumbar spine rehab, cervical disc decompression therapy, and functional kinetic recovery.'
    },
    {
        _id: 'doc-pulmo-1',
        firstName: 'Amina',
        lastName: 'Tariq',
        domain: 'Pulmonology & Respiratory Care',
        doctorId: 'MT-D-721094',
        experience: '11+ Years',
        patientsTreated: '800+',
        successRate: '96.9%',
        availabilityStatus: 'Available',
        rating: 4.8,
        about: 'Expert in pulmonary rehabilitation, inspiratory muscle training, and breathing pattern restoration for post-infection and COPD patients.'
    },
    {
        _id: 'doc-sports-1',
        firstName: 'Liam',
        lastName: 'Gallagher',
        domain: 'Sports Medicine & Athletics',
        doctorId: 'MT-D-619283',
        experience: '9+ Years',
        patientsTreated: '1,100+',
        successRate: '98.7%',
        availabilityStatus: 'Available',
        rating: 4.9,
        about: 'Sports physician and kinetic rehabilitation consultant for collegiate and professional athletes, focusing on rotator cuff and hamstring tears.'
    },
    {
        _id: 'doc-rheum-1',
        firstName: 'Chloe',
        lastName: 'Zhao',
        domain: 'Rheumatology & Arthritis',
        doctorId: 'MT-D-839102',
        experience: '13+ Years',
        patientsTreated: '900+',
        successRate: '97.4%',
        availabilityStatus: 'Available',
        rating: 4.9,
        about: 'Clinical Rheumatologist dedicated to autoimmune arthritis care, gentle joint mobility protocols, and systemic inflammation reduction.'
    },
    {
        _id: 'doc-psych-1',
        firstName: 'Julian',
        lastName: 'Sterling',
        domain: 'Psychology & Behavioral Health',
        doctorId: 'MT-D-910283',
        experience: '15+ Years',
        patientsTreated: '1,300+',
        successRate: '98.0%',
        availabilityStatus: 'Available',
        rating: 4.9,
        about: 'Clinical Health Psychologist specializing in chronic illness adaptation, somatic symptom management, and cognitive behavioral therapy for pain.'
    },
    {
        _id: 'doc-physician-1',
        firstName: 'Maya',
        lastName: 'Patel',
        domain: 'General Medicine & Internal Care',
        doctorId: 'MT-D-482176',
        experience: '12+ Years',
        patientsTreated: '1,400+',
        successRate: '98.1%',
        availabilityStatus: 'Available',
        rating: 4.9,
        about: 'Experienced physician providing comprehensive primary care, preventive health screenings, and coordinated support for chronic conditions.'
    }
];

