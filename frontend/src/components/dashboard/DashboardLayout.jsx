import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import ConnectDoctorModal from './patient/ConnectDoctorModal';
import NotificationCenter from './NotificationCenter';
import AiAssistant from './AiAssistant';
import { useState, useEffect } from 'react';
import axios from 'axios';
import { ChevronDown, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import LanguageSelector from '../LanguageSelector';

const PatientNavbar = () => {
    const [patient, setPatient] = useState(null);
    const [profileOpen, setProfileOpen] = useState(false);
    const navigate = useNavigate();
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
                setPatient(res.data);
            } catch (err) {
                console.error("Failed to fetch user profile", err);
                const userStr = localStorage.getItem('user');
                if (userStr) setPatient(JSON.parse(userStr));
            }
        };
        fetchUser();
    }, []);

    if (!patient) return null;

    return (
        <div className="sticky top-0 z-30 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-gray-100 dark:border-slate-800 px-8 py-4 mb-6 transition-all duration-300">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-xl font-extrabold text-gray-900 dark:text-white flex items-center gap-2">
                        {t('welcomeBack')}, {patient.firstName}
                    </h1>
                    <p className="text-xs text-gray-500 font-mono mt-0.5 flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        MediTrack ID: <span className="font-bold text-gray-700 dark:text-gray-300">{patient.patientId || 'MT-P-Verified'}</span>
                    </p>
                </div>
                <div className="flex items-center gap-4">
                    <LanguageSelector compact />
                    <NotificationCenter />
                    <div className="relative">
                        <button type="button" aria-label="Open patient menu" aria-expanded={profileOpen} onClick={() => setProfileOpen(open => !open)} className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center font-bold text-base shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all focus:outline-none focus:ring-4 focus:ring-emerald-200">
                            {patient.firstName ? patient.firstName[0].toUpperCase() : 'P'}
                            <ChevronDown size={13} className="absolute bottom-1 right-1" />
                        </button>
                        {profileOpen && <>
                            <button aria-label="Close profile menu" className="fixed inset-0 z-40 cursor-default" onClick={() => setProfileOpen(false)} />
                            <div className="absolute right-0 top-14 z-50 w-64 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                                <div className="border-b border-slate-100 px-3 py-3 dark:border-slate-700"><p className="font-bold text-slate-900 dark:text-white">{patient.firstName} {patient.lastName}</p><p className="mt-0.5 truncate text-xs text-slate-500">{patient.email}</p></div>
                                {[['My Profile','/dashboard/patient/profile'],['Appointments','/dashboard/patient/appointments'],['Daily Plans','/dashboard/patient/daily-plan'],['Recovery Details','/dashboard/patient/recovery']].map(([label,path]) => <button key={path} onClick={() => { setProfileOpen(false); navigate(path); }} className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-200 dark:hover:bg-slate-800"><UserRound size={15}/>{label}</button>)}
                            </div>
                        </>}
                    </div>
                </div>
            </div>
        </div>
    );
};

const DashboardLayout = () => {
    const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);

    return (
        <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0b1120] overflow-hidden flex">
            <Sidebar onOpenConnectModal={() => setIsConnectModalOpen(true)} />

            {/* Main Content Area */}
            <div className="flex-1 ml-64 relative h-screen overflow-y-auto">
                <PatientNavbar />

                <main className="px-8 pb-8">
                    <Outlet />
                </main>
            </div>

            <ConnectDoctorModal
                isOpen={isConnectModalOpen}
                onClose={() => setIsConnectModalOpen(false)}
            />
            <AiAssistant />
        </div>
    );
};

export default DashboardLayout;
