import { useState, useEffect } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Users, Calendar, Activity, User, Settings, Clock, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import axios from 'axios';
import AiAssistant from './AiAssistant';
import { useLanguage } from '../../context/LanguageContext';
import LanguageSelector from '../LanguageSelector';

const DoctorSidebar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useLanguage();

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <aside className="w-64 bg-white dark:bg-slate-900 h-screen fixed left-0 top-0 border-r border-gray-100 dark:border-slate-800 flex flex-col z-50">
            <div className="p-6 border-b border-gray-100 dark:border-slate-800/80">
                <div onClick={() => navigate('/')} className="flex items-center gap-2.5 cursor-pointer group">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/20 group-hover:scale-105 transition-transform">
                        <Activity size={22} className="stroke-[2.5]" />
                    </div>
                    <div>
                        <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                            Medi<span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-400">Track</span>
                        </span>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">{t('physicianPortal')}</span>
                    </div>
                </div>
            </div>

            <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto pt-5">
                <button
                    onClick={() => navigate('/dashboard/doctor/requests')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all
                        ${isActive('/dashboard/doctor/requests')
                            ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md shadow-emerald-500/20'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/60 dark:hover:bg-slate-800/60'}`}
                >
                    <Users size={18} />
                    <span>{t('patientRequests')}</span>
                </button>

                <button
                    onClick={() => navigate('/dashboard/doctor')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all
                        ${isActive('/dashboard/doctor') || location.pathname.startsWith('/dashboard/doctor/patient')
                            ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md shadow-emerald-500/20'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/60 dark:hover:bg-slate-800/60'}`}
                >
                    <Activity size={18} />
                    <span>{t('activePatients')}</span>
                </button>

                <button
                    onClick={() => navigate('/dashboard/doctor/history')}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all
                        ${isActive('/dashboard/doctor/history')
                            ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md shadow-emerald-500/20'
                            : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/60 dark:hover:bg-slate-800/60'}`}
                >
                    <Clock size={18} />
                    <span>{t('pastCases')}</span>
                </button>

                <div className="pt-4 mt-4 border-t border-gray-100 dark:border-slate-800/80">
                    <button
                        onClick={() => navigate('/dashboard/doctor/settings')}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl font-bold text-sm transition-all
                            ${isActive('/dashboard/doctor/settings')
                                ? 'bg-gradient-to-r from-emerald-600 to-emerald-700 text-white shadow-md shadow-emerald-500/20'
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/60 dark:hover:bg-slate-800/60'}`}
                    >
                        <Settings size={18} />
                        <span>{t('settings')}</span>
                    </button>
                </div>
            </nav>

            <div className="p-4 border-t border-gray-100 dark:border-slate-800">
                <div className="mb-2 px-2"><LanguageSelector /></div>
                <button onClick={logout} className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-2xl font-bold text-sm transition-colors">
                    <LogOut size={18} />
                    <span>{t('logout')}</span>
                </button>
            </div>
        </aside>
    );
};

const DoctorNavbar = () => {
    const [doctor, setDoctor] = useState(null);
    const { t } = useLanguage();

    useEffect(() => {
        const fetchUser = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return;
                const res = await axios.get('http://localhost:5001/api/auth/me', {
                    headers: { 'x-auth-token': token }
                });
                localStorage.setItem('user', JSON.stringify(res.data));
                setDoctor(res.data);
            } catch (err) {
                console.error("Failed to fetch doctor profile", err);
                const userStr = localStorage.getItem('user');
                if (userStr) setDoctor(JSON.parse(userStr));
            }
        };
        fetchUser();
    }, []);

    if (!doctor) return null;

    return (
        <div className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-100 dark:border-slate-800 px-8 py-4 mb-6 transition-all duration-300">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                        {t('welcomeBack')}, Dr. {doctor.lastName}
                    </h1>
                    <p className="text-xs text-emerald-600 dark:text-teal-400 font-semibold">
                        Department: {doctor.domain || 'Medical Specialist'} • ID: {doctor.doctorId || 'VERIFIED'}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <LanguageSelector compact />
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-base shadow-md">
                        {doctor.firstName[0]}
                    </div>
                </div>
            </div>
        </div>
    );
};

const DoctorDashboardLayout = () => {
    return (
        <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0b1120] overflow-hidden flex">
            <DoctorSidebar />
            <div className="flex-1 ml-64 relative h-screen overflow-y-auto">
                <DoctorNavbar />
                <main className="p-8 pt-2">
                    <Outlet />
                </main>
            </div>
            <AiAssistant />
        </div>
    );
};

export default DoctorDashboardLayout;
