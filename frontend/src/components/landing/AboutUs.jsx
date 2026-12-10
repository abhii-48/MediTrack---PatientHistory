import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
    Stethoscope,
    Upload,
    Pill,
    HeartPulse,
    ShieldCheck,
    Users,
    MessageSquare,
    FileText,
    ClipboardList,
    ArrowRight,
    Sparkles,
    CheckCircle2
} from 'lucide-react';

const platformPillars = [
    {
        icon: Users,
        title: 'Multi-Department Doctor Availability',
        description:
            'Browse and connect with verified specialists across 14+ medical departments—including Cardiology, Neurology, Orthopedics, Physiotherapy, Sports Medicine, Pulmonology, Rheumatology, Endocrinology, Pain Management, Psychology, Geriatrics, and Nutrition.',
        badge: '14+ Clinical Departments',
        color: 'text-emerald-600 dark:text-teal-400',
        bg: 'bg-emerald-50 dark:bg-emerald-950/50'
    },
    {
        icon: Upload,
        title: 'Past Medical History & Document Uploads',
        description:
            'Securely upload past lab reports, radiology scans, prescriptions, and discharge summaries in PDF, JPG, JPEG, or DOCX format. Choose the exact doctors from your appointments who are authorized to view each file.',
        badge: 'PDF • JPG • JPEG • DOCX',
        color: 'text-emerald-600 dark:text-emerald-400',
        bg: 'bg-emerald-50 dark:bg-emerald-950/50'
    },
    {
        icon: Stethoscope,
        title: 'History-Driven Doctor Medication & Suggestions',
        description:
            'Your selected specialists review your uploaded documents, known allergies, chronic conditions, and past surgeries to prescribe targeted medications, write consultation suggestions, and build personalized recovery programs.',
        badge: 'Personalized Clinical Guidance',
        color: 'text-rose-600 dark:text-rose-400',
        bg: 'bg-rose-50 dark:bg-rose-950/50'
    },
    {
        icon: Pill,
        title: 'Daily Medication Dosage & Adherence Tracking',
        description:
            'Patients can update their daily medication dosage, mark morning/afternoon/evening/night intake status, and maintain an accurate daily log that keeps every appointed doctor informed in real time.',
        badge: 'Live Dosage Updates',
        color: 'text-teal-600 dark:text-teal-400',
        bg: 'bg-teal-50 dark:bg-teal-950/50'
    },
    {
        icon: HeartPulse,
        title: 'Vitals, Pain Trends & Recovery Analytics',
        description:
            'Log Blood Pressure, Heart Rate, Oxygen Saturation (SpO2), Blood Sugar, Temperature, Weight, and daily Pain Levels. Track recovery scores and consistency through interactive charts and a printable Health Passport.',
        badge: 'Biometrics & Health Passport',
        color: 'text-amber-600 dark:text-amber-400',
        bg: 'bg-amber-50 dark:bg-amber-950/50'
    },
    {
        icon: MessageSquare,
        title: 'Real-Time Chat & Guided Rehab Routines',
        description:
            'Communicate directly with your connected doctors via real-time messaging, complete doctor-assigned video exercises with automated reset timers, and stay aligned on daily recovery tasks.',
        badge: 'Direct Doctor-Patient Sync',
        color: 'text-violet-600 dark:text-violet-400',
        bg: 'bg-violet-50 dark:bg-violet-950/50'
    }
];

const AboutUs = () => {
    return (
        <section
            id="about-us"
            className="py-24 bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 relative overflow-hidden transition-colors duration-300"
        >
            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                {/* Top Intro */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="lg:col-span-7 space-y-5"
                    >
                        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-teal-300 text-xs font-extrabold uppercase tracking-wider border border-emerald-200 dark:border-emerald-800">
                            <Sparkles size={14} /> About Us • MediTrack Healthcare
                        </div>
                        <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
                            Built to Connect Every Patient&apos;s{' '}
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-300">
                                Medical History With the Right Specialists
                            </span>
                        </h2>
                        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
                            MediTrack is a unified clinical care and rehabilitation platform designed so patients never have to repeat their medical story across clinics. Whether you are consulting a Cardiologist, Orthopedic Surgeon, Neurologist, or Physiotherapist, you maintain one complete digital Health Passport—uploading past medical documents, updating daily medication dosages, and receiving evidence-guided suggestions from the exact doctors you select.
                        </p>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                            {[
                                'Available specialists across 14+ clinical departments',
                                'Upload past records in PDF, JPG, JPEG & DOCX formats',
                                'Strict per-doctor document sharing for appointments',
                                'Doctor-prescribed medications & custom recovery plans',
                                'Patient-updated daily medication dosage tracker',
                                'Printable Health Passport, vitals log & real-time chat'
                            ].map((point, idx) => (
                                <div key={idx} className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300 font-medium">
                                    <CheckCircle2 size={18} className="text-emerald-500 shrink-0 mt-0.5" />
                                    <span>{point}</span>
                                </div>
                            ))}
                        </div>
                    </motion.div>

                    {/* Right Summary Card */}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="lg:col-span-5"
                    >
                        <div className="rounded-3xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 text-white p-8 shadow-2xl border border-slate-800 space-y-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 flex items-center justify-center shadow-lg">
                                    <ShieldCheck size={26} />
                                </div>
                                <div>
                                    <h3 className="text-xl font-extrabold">How MediTrack Protects &amp; Empowers Care</h3>
                                    <p className="text-xs text-teal-300 font-semibold">End-to-End Coordinated Patient Workflow</p>
                                </div>
                            </div>

                            <div className="space-y-4 text-sm text-slate-300">
                                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                    <span className="font-bold text-white block mb-1 flex items-center gap-2">
                                        <FileText size={16} className="text-teal-400" /> 1. Upload &amp; Select Access
                                    </span>
                                    Upload past reports (PDF, JPG, JPEG, DOCX) and select the exact appointed doctors who can inspect them.
                                </div>
                                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                    <span className="font-bold text-white block mb-1 flex items-center gap-2">
                                        <ClipboardList size={16} className="text-emerald-400" /> 2. Tailored Medication &amp; Care Plan
                                    </span>
                                    Doctors review your history, allergies, and scans to suggest medications, consultation notes, and recovery tasks.
                                </div>
                                <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
                                    <span className="font-bold text-white block mb-1 flex items-center gap-2">
                                        <Pill size={16} className="text-rose-400" /> 3. Daily Dosage &amp; Vitals Sync
                                    </span>
                                    Update your daily medication dosage and vital signs anytime so your care team tracks your recovery live.
                                </div>
                            </div>

                            <Link
                                to="/register"
                                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-500 hover:from-teal-400 hover:to-emerald-400 text-slate-950 font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg transition-all"
                            >
                                Join MediTrack Now <ArrowRight size={17} />
                            </Link>
                        </div>
                    </motion.div>
                </div>

                {/* 6 Core Feature Pillars */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {platformPillars.map((pillar, idx) => (
                        <motion.div
                            key={pillar.title}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.06 }}
                            whileHover={{ y: -4 }}
                            className="p-7 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-100 dark:border-slate-700/80 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-3 mb-5">
                                    <div className={`w-12 h-12 rounded-2xl ${pillar.bg} ${pillar.color} flex items-center justify-center`}>
                                        <pillar.icon size={23} />
                                    </div>
                                    <span className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-300 text-[10px] font-extrabold uppercase tracking-wider">
                                        {pillar.badge}
                                    </span>
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                                    {pillar.title}
                                </h3>
                                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                                    {pillar.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default AboutUs;
