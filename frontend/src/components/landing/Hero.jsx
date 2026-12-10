
import { motion } from 'framer-motion';
import { ArrowRight, Activity, ShieldCheck, HeartPulse, Stethoscope, Sparkles, Brain, Bone, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

const Hero = () => {
    return (
        <div id="home" className="relative pt-28 pb-16 lg:pt-36 lg:pb-24 overflow-hidden bg-white dark:bg-slate-900 transition-colors duration-300">
            {/* Ambient Background Glows */}
            <div className="absolute top-0 right-0 -translate-y-1/4 translate-x-1/4 w-[600px] h-[600px] bg-teal-400/20 dark:bg-teal-900/20 rounded-full blur-3xl pointer-events-none" />
            <div className="absolute top-1/3 left-0 -translate-y-1/4 -translate-x-1/4 w-[600px] h-[600px] bg-emerald-500/20 dark:bg-emerald-950/30 rounded-full blur-3xl pointer-events-none" />

            <div className="relative max-w-7xl mx-auto px-6 lg:px-8 flex flex-col items-center text-center">

                {/* Badge */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="mb-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-teal-300 text-xs md:text-sm font-bold shadow-sm backdrop-blur-sm"
                >
                    <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
                    </span>
                    MediTrack 2.0 • Unified Healthcare & Recovery Ecosystem
                </motion.div>

                {/* Main Headline */}
                <motion.h1
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-slate-900 dark:text-white mb-6 max-w-5xl leading-tight"
                >
                    Connected Care, Multi-Department Doctors & <br className="hidden sm:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 via-teal-500 to-emerald-600 dark:from-emerald-400 dark:via-teal-300 dark:to-emerald-400 animate-gradient bg-300%">
                        Complete Patient History.
                    </span>
                </motion.h1>

                {/* Subtitle */}
                <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.2 }}
                    className="max-w-3xl text-base sm:text-xl text-slate-600 dark:text-slate-300 mb-10 leading-relaxed font-medium"
                >
                    MediTrack bridges patients with specialist physicians across Cardiology, Neurology, Orthopedics, Physiotherapy, and 10+ medical departments. Manage longitudinal clinical history, vital signs, and tailored recovery programs all in one intelligent portal.
                </motion.p>

                {/* CTA Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.3 }}
                    className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto"
                >
                    <Link
                        to="/register"
                        className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-600 text-white font-extrabold text-base shadow-xl shadow-emerald-500/25 hover:shadow-teal-500/25 hover:scale-105 transition-all duration-300"
                    >
                        Start Your Recovery Journey <ArrowRight size={20} />
                    </Link>
                    <Link
                        to="/login"
                        className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white font-bold text-base hover:bg-slate-200 dark:hover:bg-slate-700 transition-all border border-slate-200 dark:border-slate-700"
                    >
                        <Stethoscope size={20} className="text-emerald-600 dark:text-teal-400" /> Physician Portal Access
                    </Link>
                </motion.div>

                {/* Trust Stats Strip */}
                <div className="mt-14 w-full max-w-4xl grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
                    <div className="p-4 rounded-2xl bg-gray-50/80 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800">
                        <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-teal-400">14+</span>
                        <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mt-1">Medical Specialties</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-gray-50/80 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800">
                        <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-teal-400">100%</span>
                        <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mt-1">Digital Medical Passport</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-gray-50/80 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800">
                        <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-teal-400">Real-Time</span>
                        <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mt-1">Biometrics & Vitals Log</span>
                    </div>
                    <div className="p-4 rounded-2xl bg-gray-50/80 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-800">
                        <span className="text-2xl sm:text-3xl font-extrabold text-emerald-600 dark:text-teal-400">99.2%</span>
                        <span className="block text-xs font-semibold text-gray-500 dark:text-gray-400 mt-1">Care Plan Adherence</span>
                    </div>
                </div>

                {/* Feature Highlight Cards */}
                <div className="mt-16 w-full grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                    {[
                        { 
                            icon: HeartPulse, 
                            title: 'Complete Patient History', 
                            text: 'Manage allergies, chronic illnesses, prescription medications, surgical records, and multi-day vitals logs in a unified health passport.',
                            color: 'text-rose-500', 
                            bg: 'bg-rose-50 dark:bg-rose-950/40' 
                        },
                        { 
                            icon: Users, 
                            title: 'Cross-Department Care', 
                            text: 'Connect concurrently with specialists across Cardiology, Neurology, Orthopedics, and Physiotherapy without fragmented records.',
                            color: 'text-emerald-600 dark:text-teal-400', 
                            bg: 'bg-emerald-50 dark:bg-emerald-950/40' 
                        },
                        { 
                            icon: ShieldCheck, 
                            title: 'Doctor Supervised Recovery', 
                            text: 'Physicians build custom tasks, assign guided rehabilitation routines, track pain score fluctuations, and log clinical notes.',
                            color: 'text-emerald-500', 
                            bg: 'bg-emerald-50 dark:bg-emerald-950/40' 
                        },
                    ].map((feature, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 25 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.1 + idx * 0.1 }}
                            whileHover={{ y: -4 }}
                            className="p-7 rounded-3xl bg-white dark:bg-slate-800/90 border border-slate-100 dark:border-slate-700/80 shadow-xl shadow-slate-100 dark:shadow-slate-950/50 flex flex-col justify-between"
                        >
                            <div>
                                <div className={`w-12 h-12 rounded-2xl ${feature.bg} ${feature.color} flex items-center justify-center mb-5`}>
                                    <feature.icon size={24} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2">{feature.title}</h3>
                                <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">{feature.text}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Hero;
