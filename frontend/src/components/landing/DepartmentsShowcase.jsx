import { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
    HeartPulse, 
    Brain, 
    Bone, 
    Activity, 
    Wind, 
    ShieldAlert, 
    ArrowRight, 
    Users, 
    Sparkles, 
    Stethoscope 
} from 'lucide-react';
import { DEPARTMENTS } from '../../data/departments';

const iconComponents = {
    HeartPulse,
    Brain,
    Bone,
    Activity,
    Wind,
    ShieldAlert,
    Stethoscope
};

const DepartmentsShowcase = () => {
    const [selectedCategory, setSelectedCategory] = useState(DEPARTMENTS[0]);

    return (
        <section id="departments" className="py-24 bg-white dark:bg-slate-900 transition-colors duration-300 relative overflow-hidden">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-50 dark:bg-teal-950/50 text-teal-700 dark:text-teal-300 text-xs font-bold uppercase tracking-wider mb-3 border border-teal-200 dark:border-teal-900">
                        <Sparkles size={14} /> Multi-Department Network
                    </div>
                    <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        Specialized Care Teams Across Departments
                    </h2>
                    <p className="mt-4 text-base sm:text-lg text-slate-600 dark:text-slate-400">
                        Patients can connect concurrently with verified physicians across 14+ specialized departments. Unified records, continuous progress tracking, and shared clinical history.
                    </p>
                </div>

                {/* Grid of Department Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {DEPARTMENTS.slice(0, 8).map((dept, idx) => {
                        const Icon = iconComponents[dept.icon] || Stethoscope;
                        return (
                            <motion.div
                                key={dept.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: idx * 0.05 }}
                                whileHover={{ y: -5 }}
                                className="p-6 rounded-3xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/80 hover:border-emerald-500/50 hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className={`p-3 rounded-2xl bg-gradient-to-br ${dept.accentColor} text-white shadow-md group-hover:scale-105 transition-transform`}>
                                            <Icon size={22} />
                                        </div>
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                            Specialty
                                        </span>
                                    </div>
                                    <h3 className="font-bold text-lg text-slate-900 dark:text-white mb-1.5 group-hover:text-emerald-600 dark:group-hover:text-teal-400 transition-colors">
                                        {dept.name}
                                    </h3>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-4">
                                        {dept.shortDesc}
                                    </p>

                                    {/* Specialty Tags */}
                                    <div className="flex flex-wrap gap-1.5 mb-4">
                                        {dept.specialties?.slice(0, 2).map((s, i) => (
                                            <span key={i} className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700">
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <Link
                                    to="/login"
                                    className="pt-3 border-t border-slate-200/60 dark:border-slate-700/60 flex items-center justify-between text-xs font-bold text-emerald-600 dark:text-teal-400 group-hover:underline"
                                >
                                    <span>Consult Specialists</span>
                                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>

                {/* Explore Banner */}
                <div className="mt-12 p-8 rounded-3xl bg-gradient-to-r from-emerald-900 via-emerald-950 to-slate-900 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-emerald-800">
                    <div>
                        <h3 className="text-2xl font-bold mb-1">Recovering from a complex condition?</h3>
                        <p className="text-sm text-slate-300 max-w-xl">
                            MediTrack enables synchronized multi-specialty care teams. Your cardiologist, orthopedic surgeon, and physical therapist stay aligned on your progress.
                        </p>
                    </div>
                    <Link
                        to="/register"
                        className="px-6 py-3.5 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-extrabold text-sm shadow-lg whitespace-nowrap transition-all"
                    >
                        Create Patient Account
                    </Link>
                </div>
            </div>
        </section>
    );
};

export default DepartmentsShowcase;
