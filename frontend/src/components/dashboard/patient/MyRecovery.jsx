import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
    Activity, 
    Plus, 
    ChevronRight, 
    User, 
    HeartPulse, 
    Stethoscope, 
    Calendar, 
    Sparkles, 
    ArrowRight, 
    CheckCircle,
    Brain,
    Bone,
    Wind,
    ShieldCheck
} from 'lucide-react';
import ConnectDoctorModal from './ConnectDoctorModal';

const MyRecovery = () => {
    const navigate = useNavigate();
    const [programs, setPrograms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
    const [userData, setUserData] = useState(null);

    useEffect(() => {
        const fetchPrograms = async () => {
            try {
                const token = localStorage.getItem('token');
                const userStr = localStorage.getItem('user');
                if (userStr) setUserData(JSON.parse(userStr));

                const res = await axios.get('http://localhost:5001/api/doctors/active-doctors', {
                    headers: { 'x-auth-token': token }
                });
                setPrograms(res.data);
                setLoading(false);
            } catch (err) {
                console.error("Failed to fetch programs", err);
                setLoading(false);
            }
        };
        fetchPrograms();
    }, []);

    // Unique departments patient is connected with
    const activeDepartments = Array.from(new Set(programs.map(p => p.doctor?.domain).filter(Boolean)));

    if (loading) return (
        <div className="flex items-center justify-center h-full py-24 text-gray-400">
            <Activity className="animate-spin mr-2" /> Loading care dashboard...
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto py-6 space-y-8 pb-16">
            {/* Header Welcome & Health Status Banner */}
            <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 p-8 text-white shadow-xl overflow-hidden border border-slate-800">
                <div className="absolute right-0 top-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                    <div>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/20 text-teal-300 text-xs font-bold uppercase tracking-wider mb-3 border border-teal-500/30">
                            <Sparkles size={14} /> Multi-Specialty Recovery Hub
                        </div>
                        <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight">
                            Welcome back, {userData?.firstName || 'Patient'}
                        </h1>
                        <p className="text-slate-300 text-sm md:text-base mt-1.5 max-w-xl">
                            Track daily rehabilitation protocols, coordinate with your multi-department medical team, and review recovery milestones.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <button
                            onClick={() => navigate('/dashboard/patient/history')}
                            className="px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-sm border border-white/20 transition-all flex items-center gap-2"
                        >
                            <Activity size={16} /> Clinical History
                        </button>
                        <button
                            onClick={() => setIsConnectModalOpen(true)}
                            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white font-bold text-sm shadow-lg shadow-teal-500/20 transition-all flex items-center gap-2"
                        >
                            <Plus size={16} /> Connect Specialist
                        </button>
                    </div>
                </div>

                {/* Status Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-slate-800">
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                        <span className="text-xs text-slate-400 block font-medium">Active Programs</span>
                        <span className="text-xl font-extrabold text-teal-400 mt-0.5 block">{programs.length} Ongoing</span>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                        <span className="text-xs text-slate-400 block font-medium">Connected Departments</span>
                        <span className="text-xl font-extrabold text-emerald-400 mt-0.5 block">{activeDepartments.length} Specialties</span>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                        <span className="text-xs text-slate-400 block font-medium">Care Adherence</span>
                        <span className="text-xl font-extrabold text-emerald-400 mt-0.5 block">92% On Track</span>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                        <span className="text-xs text-slate-400 block font-medium">Patient Status</span>
                        <span className="text-xl font-extrabold text-white mt-0.5 flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                            Active Care
                        </span>
                    </div>
                </div>
            </div>

            {/* Care Team Section */}
            <div>
                <div className="flex items-center justify-between mb-4">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <Stethoscope size={22} className="text-emerald-600 dark:text-teal-400" />
                            Your Active Care Programs & Doctors
                        </h2>
                        <p className="text-xs text-gray-500">
                            {programs.length > 0 
                                ? `You have active recovery plans across ${activeDepartments.length || 1} specialized department(s)` 
                                : 'Connect with specialists to start tailored recovery plans'}
                        </p>
                    </div>

                    {programs.length > 0 && (
                        <button
                            onClick={() => setIsConnectModalOpen(true)}
                            className="text-xs font-bold text-emerald-600 dark:text-teal-400 hover:underline flex items-center gap-1"
                        >
                            + Connect Another Department
                        </button>
                    )}
                </div>

                {programs.length === 0 ? (
                    // Empty State with Department Quick-Start
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-10 text-center border border-gray-100 dark:border-slate-800 shadow-sm space-y-6">
                        <div className="w-20 h-20 bg-emerald-50 dark:bg-slate-800 rounded-3xl flex items-center justify-center mx-auto text-emerald-600 dark:text-teal-400 shadow-inner">
                            <HeartPulse size={40} />
                        </div>
                        <div className="max-w-md mx-auto">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                                No active recovery programs yet
                            </h3>
                            <p className="text-gray-500 text-sm">
                                Connect with verified specialists from Cardiology, Neurology, Orthopedics, Physiotherapy, or Sports Medicine to begin your personalized care plan.
                            </p>
                        </div>

                        {/* Quick Start Department Pills */}
                        <div className="flex flex-wrap justify-center gap-2 pt-2">
                            {['Cardiology', 'Orthopedics & Joint Care', 'Physiotherapy & Rehabilitation', 'Neurology', 'Sports Medicine & Athletics'].map((dept, i) => (
                                <button
                                    key={i}
                                    onClick={() => setIsConnectModalOpen(true)}
                                    className="px-4 py-2 rounded-xl text-xs font-bold bg-gray-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-slate-700 hover:border-emerald-400 transition-all"
                                >
                                    {dept}
                                </button>
                            ))}
                        </div>

                        <div>
                            <button
                                onClick={() => setIsConnectModalOpen(true)}
                                className="px-8 py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all inline-flex items-center gap-2"
                            >
                                Find & Connect with Specialist <ArrowRight size={16} />
                            </button>
                        </div>
                    </div>
                ) : (
                    // Active Programs Grid
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {programs.map(prog => (
                            <div
                                key={prog.connectionId}
                                onClick={() => navigate(`/dashboard/patient/program/${prog.connectionId}`)}
                                className="group bg-white dark:bg-slate-900 p-6 rounded-3xl border border-gray-100 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-teal-500 cursor-pointer transition-all duration-300 hover:shadow-xl relative flex flex-col justify-between"
                            >
                                <div>
                                    {/* Top Row: Doctor & Department */}
                                    <div className="flex items-start justify-between gap-3 mb-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center font-bold text-xl shadow-md">
                                                {prog.doctor.firstName ? prog.doctor.firstName[0] : 'D'}
                                            </div>
                                            <div>
                                                <h3 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-teal-400 transition-colors">
                                                    Dr. {prog.doctor.firstName} {prog.doctor.lastName}
                                                </h3>
                                                <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-teal-300 border border-emerald-100 dark:border-emerald-900 mt-1">
                                                    {prog.doctor.domain || 'Specialist'}
                                                </span>
                                            </div>
                                        </div>

                                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900">
                                            Active
                                        </span>
                                    </div>

                                    {/* Problem Box */}
                                    <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-700/60 mb-5">
                                        <span className="text-[11px] text-gray-400 font-bold uppercase tracking-wider block mb-0.5">Focus Treatment</span>
                                        <p className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                                            {prog.problem}
                                        </p>
                                    </div>
                                </div>

                                {/* Bottom action */}
                                <div className="pt-4 border-t border-gray-100 dark:border-slate-800 flex items-center justify-between text-xs">
                                    <span className="text-gray-400 flex items-center gap-1 font-medium">
                                        <Activity size={14} className="text-emerald-600 dark:text-teal-400" />
                                        Daily Rehabilitation Plan
                                    </span>
                                    <div className="p-2 rounded-xl bg-emerald-50 dark:bg-slate-800 text-emerald-600 dark:text-teal-400 group-hover:bg-emerald-600 group-hover:text-white transition-all">
                                        <ChevronRight size={18} />
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <ConnectDoctorModal
                isOpen={isConnectModalOpen}
                onClose={() => setIsConnectModalOpen(false)}
            />
        </div>
    );
};

export default MyRecovery;
