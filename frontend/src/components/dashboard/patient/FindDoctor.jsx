import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, 
    Stethoscope, 
    User, 
    Clock, 
    ArrowRight, 
    X, 
    CheckCircle, 
    AlertCircle, 
    ShieldCheck, 
    Star, 
    Sparkles, 
    HeartPulse, 
    Activity, 
    Brain, 
    Bone, 
    Wind, 
    Filter,
    CalendarDays
} from 'lucide-react';
import { DEPARTMENTS, PROBLEM_DEPARTMENT_MAP, CURATED_SPECIALISTS } from '../../../data/departments';

const departmentIconMap = {
    'Cardiology': HeartPulse,
    'Neurology': Brain,
    'Orthopedics & Joint Care': Bone,
    'Physiotherapy & Rehabilitation': Activity,
    'Pulmonology & Respiratory Care': Wind,
    'Sports Medicine & Athletics': Activity
};

const FindDoctor = () => {
    const navigate = useNavigate();
    const [query, setQuery] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('All');
    const [suggestedDepartment, setSuggestedDepartment] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [profileModalDoc, setProfileModalDoc] = useState(null);
    const [connectionMsg, setConnectionMsg] = useState('');
    const [requestStatus, setRequestStatus] = useState(null); // 'success', 'error'
    const [statusMessage, setStatusMessage] = useState('');
    const [patientDocs, setPatientDocs] = useState([]);
    const [selectedDocIds, setSelectedDocIds] = useState([]);

    // Detect symptom-to-department
    useEffect(() => {
        const lowerQ = query.toLowerCase().trim();
        if (!lowerQ) {
            setSuggestedDepartment(null);
            return;
        }

        const foundKey = Object.keys(PROBLEM_DEPARTMENT_MAP).find(key => lowerQ.includes(key));
        if (foundKey) {
            setSuggestedDepartment(PROBLEM_DEPARTMENT_MAP[foundKey]);
        } else {
            setSuggestedDepartment(null);
        }
    }, [query]);

    // Fetch doctors from API, fallback gracefully to curated specialists
    const fetchDoctors = async (dept = selectedDepartment, searchParam = query) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams();
            if (dept && dept !== 'All') params.append('domain', dept);
            if (searchParam && searchParam.trim()) params.append('q', searchParam.trim());

            const res = await fetch(`http://localhost:5001/api/doctors/search?${params.toString()}`, {
                headers: { 'x-auth-token': token }
            });

            if (res.ok) {
                const data = await res.json();
                // Combine with curated specialists if database count is small
                let combined = [...data];
                const existingEmails = new Set(data.map(d => d.email || d._id));

                const filteredCurated = CURATED_SPECIALISTS.filter(c => {
                    const matchDept = (dept === 'All' || c.domain === dept);
                    const matchQ = !searchParam.trim() || 
                        c.firstName.toLowerCase().includes(searchParam.toLowerCase()) ||
                        c.lastName.toLowerCase().includes(searchParam.toLowerCase()) ||
                        c.domain.toLowerCase().includes(searchParam.toLowerCase()) ||
                        c.about.toLowerCase().includes(searchParam.toLowerCase());
                    return matchDept && matchQ && !existingEmails.has(c._id);
                });

                combined = [...combined, ...filteredCurated];
                setDoctors(combined);
            } else {
                // Fallback to curated if offline/network error
                filterCuratedLocal(dept, searchParam);
            }
        } catch (err) {
            console.error('Fetch error, using curated catalog:', err);
            filterCuratedLocal(dept, searchParam);
        } finally {
            setLoading(false);
        }
    };

    const filterCuratedLocal = (dept, searchParam) => {
        const filtered = CURATED_SPECIALISTS.filter(c => {
            const matchDept = (dept === 'All' || c.domain === dept);
            const matchQ = !searchParam || 
                c.firstName.toLowerCase().includes(searchParam.toLowerCase()) ||
                c.lastName.toLowerCase().includes(searchParam.toLowerCase()) ||
                c.domain.toLowerCase().includes(searchParam.toLowerCase()) ||
                c.about.toLowerCase().includes(searchParam.toLowerCase());
            return matchDept && matchQ;
        });
        setDoctors(filtered);
    };

    // Initial load
    useEffect(() => {
        fetchDoctors('All', '');
        const loadDocs = async () => {
            try {
                const token = localStorage.getItem('token');
                if (!token) return;
                const res = await fetch('http://localhost:5001/api/patient/medical-history', {
                    headers: { 'x-auth-token': token }
                });
                if (res.ok) {
                    const data = await res.json();
                    setPatientDocs(data.documents || []);
                }
            } catch (err) {
                console.error('Could not load patient docs:', err);
            }
        };
        loadDocs();
    }, []);

    // Filter by department pill click
    const handleDepartmentSelect = (deptId) => {
        setSelectedDepartment(deptId);
        fetchDoctors(deptId, query);
    };

    const handleConnect = async () => {
        if (!selectedDoctor) return;
        if (!connectionMsg.trim()) {
            alert('Please describe your condition or medical question.');
            return;
        }

        try {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            const user = userStr ? JSON.parse(userStr) : null;

            if (!user) {
                alert('Please sign in to connect with specialists.');
                return;
            }

            const res = await fetch('http://localhost:5001/api/doctors/connect', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-auth-token': token
                },
                body: JSON.stringify({
                    patientId: user.id || user._id,
                    doctorId: selectedDoctor._id,
                    problem: query || selectedDoctor.domain,
                    message: connectionMsg,
                    sharedDocumentIds: selectedDocIds
                })
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.msg || 'Failed to send request');

            setRequestStatus('success');
            setStatusMessage(`Your appointment & connection request was sent to Dr. ${selectedDoctor.lastName}.`);
            setTimeout(() => {
                setSelectedDoctor(null);
                setRequestStatus(null);
                setConnectionMsg('');
                setSelectedDocIds([]);
                setStatusMessage('');
            }, 2000);
        } catch (err) {
            setRequestStatus('error');
            setStatusMessage(err.message || 'Unable to connect to specialist.');
        }
    };

    return (
        <div className="space-y-8 min-h-[85vh] max-w-7xl mx-auto pb-16">
            {/* Header Banner */}
            <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 p-8 md:p-12 text-white shadow-xl overflow-hidden border border-slate-800">
                <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10 max-w-3xl">
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold uppercase tracking-wider mb-4 border border-emerald-500/30">
                        <Sparkles size={14} /> Multi-Department Clinical Network
                    </div>
                    <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight mb-4">
                        Find Specialists & <br className="hidden sm:block" />
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 to-emerald-400">
                            Coordinate Your Care Team
                        </span>
                    </h1>
                    <p className="text-slate-300 text-base md:text-lg leading-relaxed">
                        Connect with verified specialists from 14+ clinical departments. Manage simultaneous consultations for integrated physical and clinical recovery.
                    </p>

                    {/* Search Bar */}
                    <div className="mt-8 flex flex-col sm:flex-row gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && fetchDoctors(selectedDepartment, query)}
                                placeholder="Describe symptoms (e.g. knee surgery rehab, hypertension, stroke recovery) or doctor name..."
                                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white/10 dark:bg-slate-800/80 backdrop-blur-md border border-white/20 text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-cyan-400 transition-all text-sm md:text-base"
                            />
                        </div>
                        <button
                            onClick={() => fetchDoctors(selectedDepartment, query)}
                            className="px-6 py-3.5 bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white font-bold rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2 whitespace-nowrap"
                        >
                            <Search size={18} /> Search Specialists
                        </button>
                    </div>

                    {/* AI / Smart Symptom Suggestion Pill */}
                    <AnimatePresence>
                        {suggestedDepartment && (
                            <motion.div
                                initial={{ opacity: 0, y: 8 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -8 }}
                                className="mt-4 inline-flex items-center gap-3 bg-white/15 backdrop-blur-md px-4 py-2 rounded-xl border border-teal-400/30 text-sm"
                            >
                                <Sparkles size={16} className="text-teal-400" />
                                <span>Suggested department based on symptoms:</span>
                                <button
                                    onClick={() => handleDepartmentSelect(suggestedDepartment)}
                                    className="font-bold text-teal-300 hover:text-white underline underline-offset-2 flex items-center gap-1"
                                >
                                    {suggestedDepartment} <ArrowRight size={14} />
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Department Filter Carousel */}
            <div className="space-y-3">
                <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white flex items-center gap-2">
                        <Filter size={18} className="text-emerald-600 dark:text-emerald-400" />
                        Browse by Clinical Department
                    </h3>
                    <span className="text-xs text-gray-500">{doctors.length} Specialists Available</span>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
                    <button
                        onClick={() => handleDepartmentSelect('All')}
                        className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border ${
                            selectedDepartment === 'All'
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/20'
                                : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-slate-700 hover:border-emerald-400'
                        }`}
                    >
                        All Departments
                    </button>
                    {DEPARTMENTS.map(dept => (
                        <button
                            key={dept.id}
                            onClick={() => handleDepartmentSelect(dept.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-semibold whitespace-nowrap transition-all border flex items-center gap-2 ${
                                selectedDepartment === dept.id
                                    ? 'bg-emerald-600 text-white border-emerald-600 shadow-md shadow-emerald-500/20'
                                    : 'bg-white dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-slate-700 hover:border-emerald-400'
                            }`}
                        >
                            <span>{dept.name}</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* Specialist Cards Grid */}
            <div>
                {loading ? (
                    <div className="flex items-center justify-center py-20 text-gray-400">
                        <Activity className="animate-spin mr-2" /> Searching verified specialists...
                    </div>
                ) : doctors.length === 0 ? (
                    <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col items-center">
                        <div className="w-16 h-16 bg-gray-50 dark:bg-slate-800 rounded-full flex items-center justify-center mb-4 text-gray-400">
                            <Stethoscope size={32} />
                        </div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No doctors match this filter</h3>
                        <p className="text-gray-500 text-sm max-w-sm mb-4">Try clearing your search query or selecting "All Departments".</p>
                        <button
                            onClick={() => { setSelectedDepartment('All'); setQuery(''); fetchDoctors('All', ''); }}
                            className="px-6 py-2 bg-emerald-600 text-white text-sm font-bold rounded-xl"
                        >
                            Reset Filters
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {doctors.map(doc => {
                            const deptMatch = DEPARTMENTS.find(d => d.id === doc.domain) || {
                                badgeColor: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-900'
                            };

                            return (
                                <motion.div
                                    key={doc._id}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-gray-100 dark:border-slate-800 hover:border-emerald-500/50 dark:hover:border-emerald-500/50 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between group"
                                >
                                    <div>
                                        {/* Card Top: Avatar & Department */}
                                        <div className="flex items-start justify-between gap-3 mb-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center font-bold text-xl shadow-md">
                                                    {doc.firstName ? doc.firstName[0] : 'D'}
                                                </div>
                                                <div>
                                                    <h3 className="font-bold text-lg text-gray-900 dark:text-white group-hover:text-emerald-600 dark:group-hover:text-teal-400 transition-colors">
                                                        Dr. {doc.firstName} {doc.lastName}
                                                    </h3>
                                                    <span className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold border ${deptMatch.badgeColor} mt-1`}>
                                                        {doc.domain || 'Clinical Specialist'}
                                                    </span>
                                                </div>
                                            </div>

                                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 text-xs font-bold">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                                Available
                                            </span>
                                        </div>

                                        {/* About excerpt */}
                                        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-2 mb-4 leading-relaxed">
                                            {doc.about || 'Dedicated to personalized medical care, active rehabilitation, and continuous patient recovery.'}
                                        </p>

                                        {/* Metrics Row */}
                                        <div className="grid grid-cols-3 gap-2 py-3 border-y border-gray-100 dark:border-slate-800 text-center mb-5">
                                            <div>
                                                <span className="block text-xs text-gray-400">Experience</span>
                                                <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{doc.experience || '8+ Yrs'}</span>
                                            </div>
                                            <div>
                                                <span className="block text-xs text-gray-400">Patients</span>
                                                <span className="text-sm font-bold text-gray-800 dark:text-gray-200">{doc.patientsTreated || '500+'}</span>
                                            </div>
                                            <div>
                                                <span className="block text-xs text-gray-400">Rating</span>
                                                <span className="text-sm font-bold text-emerald-600 flex items-center justify-center gap-0.5">
                                                    <Star size={12} className="fill-emerald-500" />
                                                    {doc.rating || '4.9'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap gap-2 pt-2">
                                        <button
                                            onClick={() => setProfileModalDoc(doc)}
                                            className="px-4 py-2.5 rounded-xl text-xs font-bold border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors"
                                        >
                                            View Profile
                                        </button>
                                        <button
                                            onClick={() => { setSelectedDoctor(doc); setConnectionMsg(`Hello Dr. ${doc.lastName}, I would like to consult with you regarding ${query || doc.domain}.`); }}
                                            className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 transition-all flex items-center justify-center gap-1.5"
                                        >
                                            Connect <ArrowRight size={14} />
                                        </button>
                                        <button
                                            onClick={() => navigate('/dashboard/patient/appointments', { state: { doctorId: /^[a-f\d]{24}$/i.test(String(doc._id)) ? doc._id : undefined } })}
                                            className="flex-1 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5"
                                        >
                                            Book appointment <CalendarDays size={14} />
                                        </button>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Profile Modal */}
            <AnimatePresence>
                {profileModalDoc && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl p-6 border border-gray-100 dark:border-slate-800 space-y-6"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 text-white flex items-center justify-center font-bold text-2xl shadow-lg">
                                        {profileModalDoc.firstName[0]}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                            Dr. {profileModalDoc.firstName} {profileModalDoc.lastName}
                                        </h3>
                                        <p className="text-sm font-semibold text-emerald-600 dark:text-teal-400">
                                            {profileModalDoc.domain}
                                        </p>
                                        <span className="text-xs text-gray-400 font-mono">
                                            Specialist ID: {profileModalDoc.doctorId || 'VERIFIED'}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setProfileModalDoc(null)}
                                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="bg-gray-50 dark:bg-slate-800/60 p-4 rounded-2xl space-y-3">
                                <h4 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Clinical Background & Practice</h4>
                                <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                                    {profileModalDoc.about || 'Dedicated practitioner specializing in coordinated multi-department care, advanced recovery protocols, and evidence-guided rehabilitation.'}
                                </p>
                            </div>

                            <div className="grid grid-cols-3 gap-3 text-center">
                                <div className="bg-gray-50 dark:bg-slate-800/60 p-3 rounded-xl">
                                    <span className="block text-xs text-gray-400">Clinical Exp</span>
                                    <span className="text-base font-bold text-gray-900 dark:text-white">{profileModalDoc.experience || '10+ Yrs'}</span>
                                </div>
                                <div className="bg-gray-50 dark:bg-slate-800/60 p-3 rounded-xl">
                                    <span className="block text-xs text-gray-400">Total Cases</span>
                                    <span className="text-base font-bold text-gray-900 dark:text-white">{profileModalDoc.patientsTreated || '500+'}</span>
                                </div>
                                <div className="bg-gray-50 dark:bg-slate-800/60 p-3 rounded-xl">
                                    <span className="block text-xs text-gray-400">Satisfaction</span>
                                    <span className="text-base font-bold text-emerald-600">{profileModalDoc.successRate || '98%'}</span>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-2">
                                <button
                                    onClick={() => setProfileModalDoc(null)}
                                    className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-slate-800"
                                >
                                    Close
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedDoctor(profileModalDoc);
                                        setConnectionMsg(`Hello Dr. ${profileModalDoc.lastName}, I would like to consult with you regarding ${query || profileModalDoc.domain}.`);
                                        setProfileModalDoc(null);
                                    }}
                                    className="flex-1 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-lg shadow-emerald-500/20"
                                >
                                    Connect Now
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Connection Request Modal */}
            <AnimatePresence>
                {selectedDoctor && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-[130] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.95, y: 20 }}
                            animate={{ scale: 1, y: 0 }}
                            exit={{ scale: 0.95, y: 20 }}
                            className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-slate-800"
                        >
                            <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center">
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">Connect with Specialist</h3>
                                    <p className="text-xs text-gray-500">MediTrack Coordinated Care Network</p>
                                </div>
                                <button
                                    onClick={() => setSelectedDoctor(null)}
                                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-full transition-colors text-gray-400"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-6 space-y-4">
                                <div className="flex items-center gap-4 bg-emerald-50/70 dark:bg-emerald-950/40 p-4 rounded-2xl border border-emerald-100 dark:border-emerald-900/50">
                                    <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                                        {selectedDoctor.firstName[0]}
                                    </div>
                                    <div>
                                        <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">{selectedDoctor.domain}</p>
                                        <p className="font-bold text-gray-900 dark:text-white text-base">Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}</p>
                                        <p className="text-xs text-gray-500">ID: {selectedDoctor.doctorId || 'VERIFIED'}</p>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                                        Describe Your Condition & Goals
                                    </label>
                                    <textarea
                                        rows="3"
                                        value={connectionMsg}
                                        onChange={(e) => setConnectionMsg(e.target.value)}
                                        className="w-full px-4 py-3 rounded-2xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm resize-none"
                                        placeholder="Briefly state your symptoms, current treatment, or rehabilitation goals..."
                                    />
                                </div>

                                {/* Select Past Medical Documents to Share with Specific Doctor */}
                                <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 space-y-2">
                                    <label className="block text-xs font-bold text-gray-700 dark:text-gray-200">
                                        Share Past Medical Files with Dr. {selectedDoctor.lastName}
                                    </label>
                                    {patientDocs.length === 0 ? (
                                        <p className="text-[11px] text-gray-400">
                                            No uploaded medical documents found. Upload PDF/JPG/DOCX reports in Medical History to share them here.
                                        </p>
                                    ) : (
                                        <div className="space-y-1.5 max-h-32 overflow-y-auto">
                                            {patientDocs.map(doc => (
                                                <label key={doc._id} className="flex items-center gap-2 p-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-700 text-xs cursor-pointer">
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedDocIds.includes(doc._id)}
                                                        onChange={() => setSelectedDocIds(prev =>
                                                            prev.includes(doc._id)
                                                                ? prev.filter(id => id !== doc._id)
                                                                : [...prev, doc._id]
                                                        )}
                                                        className="rounded text-emerald-600"
                                                    />
                                                    <span className="font-semibold text-gray-800 dark:text-gray-200 truncate">{doc.title}</span>
                                                    <span className="ml-auto text-[10px] font-bold text-emerald-600 dark:text-teal-400 uppercase">{doc.category}</span>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                {requestStatus && (
                                    <div className={`p-3.5 rounded-xl text-sm font-semibold flex items-center gap-2 ${
                                        requestStatus === 'success' 
                                            ? 'bg-green-50 text-green-700 dark:bg-green-950/50 dark:text-green-300' 
                                            : 'bg-red-50 text-red-700 dark:bg-red-950/50 dark:text-red-300'
                                    }`}>
                                        {requestStatus === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
                                        {statusMessage}
                                    </div>
                                )}
                            </div>

                            <div className="p-6 border-t border-gray-100 dark:border-slate-800 flex justify-end gap-3 bg-gray-50/50 dark:bg-slate-900/50">
                                <button
                                    onClick={() => setSelectedDoctor(null)}
                                    className="px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleConnect}
                                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2"
                                >
                                    Send Connection Request <ArrowRight size={16} />
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FindDoctor;
