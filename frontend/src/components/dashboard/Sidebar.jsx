import { useNavigate, useLocation } from 'react-router-dom';
import {
    Activity,
    LogOut,
    Stethoscope,
    Settings,
    HeartPulse,
    Clock,
    FileText,
    Users,
    Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';

const NavItem = ({ icon: Icon, label, path, action, badge }) => {
    const location = useLocation();
    const navigate = useNavigate();
    const isActive = path && (location.pathname === path || (path === '/dashboard/patient' && location.pathname === '/dashboard/patient/'));

    return (
        <button
            onClick={() => action ? action() : navigate(path)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl transition-all duration-200 group relative
                ${isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-bold shadow-md shadow-indigo-500/20'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100/60 dark:hover:bg-slate-800/60 hover:text-indigo-600 dark:hover:text-cyan-400 font-semibold'
                }`}
        >
            <Icon size={19} className={isActive ? 'text-white' : 'group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors'} />
            <span className="text-sm">{label}</span>
            {badge && (
                <span className={`ml-auto text-[10px] font-extrabold px-2 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-cyan-300'}`}>
                    {badge}
                </span>
            )}
            {isActive && !badge && (
                <motion.div layoutId="active-indicator" className="ml-auto w-1.5 h-1.5 rounded-full bg-cyan-300" />
            )}
        </button>
    );
};

const Sidebar = ({ onOpenConnectModal }) => {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    return (
        <aside className="w-64 bg-white dark:bg-slate-900 h-screen fixed left-0 top-0 border-r border-gray-100 dark:border-slate-800 flex flex-col z-50">
            {/* Logo */}
            <div className="p-6 border-b border-gray-100 dark:border-slate-800/80">
                <div 
                    onClick={() => navigate('/')} 
                    className="flex items-center gap-2.5 cursor-pointer group"
                >
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-indigo-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                        <Activity size={22} className="stroke-[2.5]" />
                    </div>
                    <div>
                        <span className="text-xl font-extrabold tracking-tight text-gray-900 dark:text-white">
                            Medi<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-cyan-500 dark:from-indigo-400 dark:to-cyan-400">Track</span>
                        </span>
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-gray-400">Patient Portal</span>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 px-4 space-y-1.5 overflow-y-auto pt-5">
                <NavItem icon={HeartPulse} label="My Recovery" path="/dashboard/patient" />
                <NavItem icon={FileText} label="Medical History" path="/dashboard/patient/history" badge="Vitals" />
                <NavItem icon={Users} label="Find Specialists" path="/dashboard/patient/specialists" />
                <NavItem icon={Stethoscope} label="Quick Connect" action={onOpenConnectModal} />
                
                <div className="pt-4 mt-4 border-t border-gray-100 dark:border-slate-800/80">
                    <NavItem icon={Settings} label="Settings" path="/dashboard/patient/settings" />
                </div>
            </nav>

            {/* Logout */}
            <div className="p-4 border-t border-gray-100 dark:border-slate-800">
                <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/20 rounded-2xl transition-all font-semibold text-sm"
                >
                    <LogOut size={18} />
                    <span>Log Out</span>
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
