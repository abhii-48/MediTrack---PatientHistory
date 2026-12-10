import { motion } from 'framer-motion';
import { CalendarCheck, UserCheck, TrendingUp, HeartPulse, ShieldAlert, Users, Stethoscope, Sparkles } from 'lucide-react';

const features = [
    {
        name: 'Patient Medical Passport',
        description: 'Complete digital health profile storing allergies, chronic illnesses, active prescriptions, surgical history, and emergency contacts.',
        icon: ShieldAlert,
        color: 'text-rose-500',
        bg: 'bg-rose-50 dark:bg-rose-950/40'
    },
    {
        name: 'Multi-Department Doctors',
        description: 'Connect concurrently with specialists across Cardiology, Neurology, Orthopedics, Pulmonology, and Sports Medicine with zero record fragmentation.',
        icon: Users,
        color: 'text-emerald-600 dark:text-teal-400',
        bg: 'bg-emerald-50 dark:bg-emerald-950/40'
    },
    {
        name: 'Vitals & Biometric Tracking',
        description: 'Monitor daily blood pressure, heart rate, oxygen saturation, blood sugar, and body temperature with automated baseline anomaly detection.',
        icon: HeartPulse,
        color: 'text-teal-500',
        bg: 'bg-teal-50 dark:bg-teal-950/40'
    },
    {
        name: 'Adaptive Rehabilitation Tasks',
        description: 'Physicians prescribe targeted physical therapy videos, custom medication schedules, and daily routines with automated interval reset timers.',
        icon: CalendarCheck,
        color: 'text-emerald-500',
        bg: 'bg-emerald-50 dark:bg-emerald-950/40'
    },
];

const About = () => {
    return (
        <div id="about" className="py-24 bg-slate-50 dark:bg-slate-900/60 relative overflow-hidden transition-colors duration-300">
            <div className="max-w-7xl mx-auto px-6 lg:px-8 relative z-10">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-teal-300 text-xs font-bold uppercase tracking-wider mb-3"
                    >
                        <Sparkles size={14} /> Why Choose MediTrack?
                    </motion.div>
                    <motion.h2
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white"
                    >
                        Everything You Need for Connected Clinical Recovery
                    </motion.h2>
                    <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 }}
                        className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed"
                    >
                        MediTrack unifies the doctor-patient relationship into a cohesive, real-time ecosystem. From critical allergies and medication tracking to interactive physical rehabilitation routines.
                    </motion.p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {features.map((feature, idx) => (
                        <motion.div
                            key={feature.name}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            whileHover={{ y: -6 }}
                            className="relative p-7 bg-white dark:bg-slate-800 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700/80 hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
                        >
                            <div>
                                <div className={`inline-flex items-center justify-center p-3.5 ${feature.bg} ${feature.color} rounded-2xl mb-5 transition-transform group-hover:scale-110`}>
                                    <feature.icon size={24} />
                                </div>
                                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-2">
                                    {feature.name}
                                </h3>
                                <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                                    {feature.description}
                                </p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default About;
