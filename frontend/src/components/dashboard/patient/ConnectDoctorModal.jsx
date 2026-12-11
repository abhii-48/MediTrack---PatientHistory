import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Stethoscope, ChevronRight, CheckCircle, ArrowRight, Activity, Star, Filter } from 'lucide-react';
import { DEPARTMENTS, PROBLEM_DEPARTMENT_MAP, CURATED_SPECIALISTS } from '../../../data/departments';

const ConnectDoctorModal = ({ isOpen, onClose }) => {
    const [step, setStep] = useState(1); // 1: Search & Department, 2: Doctor List, 3: Details, 4: Connect Form
    const [query, setQuery] = useState('');
    const [selectedDepartment, setSelectedDepartment] = useState('All');
    const [suggestedDomain, setSuggestedDomain] = useState(null);
    const [doctors, setDoctors] = useState([]);
    const [selectedDoctor, setSelectedDoctor] = useState(null);
    const [connectionMsg, setConnectionMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const [patientDocs, setPatientDocs] = useState([]);
    const [selectedDocIds, setSelectedDocIds] = useState([]);

    // Feedback State
    const [status, setStatus] = useState('idle'); // idle, loading, success, error
    const [feedbackMessage, setFeedbackMessage] = useState('');

    // Reset when modal opens & load patient uploaded documents
    useEffect(() => {
        if (isOpen) {
            setStep(1);
            setQuery('');
            setSelectedDepartment('All');
            setDoctors([]);
            setSelectedDoctor(null);
            setStatus('idle');
            setFeedbackMessage('');
            setConnectionMsg('');
            setSelectedDocIds([]);

            const fetchDocs = async () => {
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
                    console.error('Failed loading docs for share:', err);
                }
            };
            fetchDocs();
        }
    }, [isOpen]);

    // Live suggestion logic
    useEffect(() => {
        const lowerQ = query.toLowerCase().trim();
        if (!lowerQ) {
            setSuggestedDomain(null);
            return;
        }
        const foundKey = Object.keys(PROBLEM_DEPARTMENT_MAP).find(key => lowerQ.includes(key));
        setSuggestedDomain(foundKey ? PROBLEM_DEPARTMENT_MAP[foundKey] : null);
    }, [query]);

    const handleSearch = async (domain = selectedDepartment) => {
        setLoading(true);
        try {
            const token = localStorage.getItem('token');
            const params = new URLSearchParams();
            if (domain && domain !== 'All') params.append('domain', domain);
            if (query.trim()) params.append('q', query.trim());

            const res = await fetch(`http://localhost:5001/api/doctors/search?${params.toString()}`, {
                headers: { 'x-auth-token': token }
            });

            let list = [];
            if (res.ok) {
                const data = await res.json();
                list = Array.isArray(data) ? data : [];
            }

            // Fallback / supplement with curated catalog
            const existingIds = new Set(list.map(d => d._id));
            const curatedFiltered = CURATED_SPECIALISTS.filter(c => {
                const matchDept = (domain === 'All' || c.domain === domain);
                const matchQ = !query.trim() || 
                    c.firstName.toLowerCase().includes(query.toLowerCase()) ||
                    c.lastName.toLowerCase().includes(query.toLowerCase()) ||
                    c.domain.toLowerCase().includes(query.toLowerCase());
                return matchDept && matchQ && !existingIds.has(c._id);
            });

            list = [...list, ...curatedFiltered];
            setDoctors(list);
            setStep(2);
        } catch (err) {
            console.error('Search Fetch Error:', err);
            // Local fallback
            const curated = CURATED_SPECIALISTS.filter(c => domain === 'All' || c.domain === domain);
            setDoctors(curated);
            setStep(2);
        } finally {
            setLoading(false);
        }
    };

    const handleSelectDoctor = (doctor) => {
        setSelectedDoctor(doctor);
        setConnectionMsg(`Hello Dr. ${doctor.lastName}, I would like to consult with you regarding ${query || doctor.domain}.`);
        setStep(4);
    };

    const handleConnectSubmit = async () => {
        if (!connectionMsg.trim()) {
            setStatus('error');
            setFeedbackMessage('Please describe your condition or medical question.');
            return;
        }

        setStatus('loading');
        try {
            const token = localStorage.getItem('token');
            const userString = localStorage.getItem('user');

            if (!token || !userString) {
                setStatus('error');
                setFeedbackMessage('Authentication error. Please log in again.');
                return;
            }

            const user = JSON.parse(userString);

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

            if (res.ok) {
                setStatus('success');
                setFeedbackMessage(`Request submitted! Dr. ${selectedDoctor.lastName} has been notified.`);
                setTimeout(() => {
                    onClose();
                }, 2000);
            } else {
                setStatus('error');
                setFeedbackMessage(data.msg || 'Failed to send connection request.');
            }
        } catch (err) {
            console.error(err);
            setStatus('error');
            setFeedbackMessage('Network error. Unable to connect to server.');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[120] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-slate-900 w-full max-w-2xl h-[620px] rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-gray-100 dark:border-slate-800"
            >
                {/* Header */}
                <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50/50 dark:bg-slate-800/40">
                    <div>
                        <div className="flex items-center gap-2 text-emerald-600 dark:text-teal-400 font-bold text-xs uppercase tracking-wider mb-1">
                            <Activity size={14} /> MediTrack Specialist Network
                        </div>
                        <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">
                            {step === 1 && "Connect with a Department Specialist"}
                            {step === 2 && `Specialists in "${selectedDepartment}"`}
                            {step === 3 && "Doctor Profile"}
                            {step === 4 && "Request Consultation"}
                        </h2>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-gray-200/60 dark:hover:bg-slate-700 rounded-full transition-colors">
                        <X size={20} className="text-gray-500" />
                    </button>
                </div>

                {/* Body */}
                <div className="flex-1 overflow-y-auto p-6">
                    {/* STEP 1: Search & Department Selection */}
                    {step === 1 && (
                        <div className="space-y-6">
                            <div className="relative">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                                <input
                                    autoFocus
                                    type="text"
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={(e) => e.key === 'Enter' && handleSearch(suggestedDomain || selectedDepartment)}
                                    placeholder="e.g., lower back stiffness, knee rehab, chest tightness..."
                                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 focus:ring-2 focus:ring-emerald-500 outline-none text-base text-gray-900 dark:text-white"
                                />
                            </div>

                            {/* Live Smart Suggestion */}
                            <AnimatePresence>
                                {suggestedDomain && (
                                    <motion.button
                                        initial={{ opacity: 0, y: 5 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        onClick={() => { setSelectedDepartment(suggestedDomain); handleSearch(suggestedDomain); }}
                                        className="w-full flex items-center justify-between p-3.5 bg-gradient-to-r from-indigo-50 to-cyan-50 dark:from-indigo-950/40 dark:to-cyan-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-left group"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="p-2 rounded-xl bg-emerald-600 text-white">
                                                <Stethoscope size={18} />
                                            </div>
                                            <div>
                                                <span className="text-xs text-emerald-600 dark:text-teal-400 font-bold uppercase tracking-wider block">Recommended Department</span>
                                                <span className="text-sm font-bold text-gray-900 dark:text-white">Consult a {suggestedDomain} Specialist</span>
                                            </div>
                                        </div>
                                        <ChevronRight size={18} className="text-emerald-600 group-hover:translate-x-1 transition-transform" />
                                    </motion.button>
                                )}
                            </AnimatePresence>

                            {/* Department Quick Chips */}
                            <div>
                                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                                    Or Choose by Clinical Department
                                </label>
                                <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
                                    <button
                                        onClick={() => handleSearch('All')}
                                        className="p-3 text-left rounded-xl bg-gray-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-transparent hover:border-emerald-300 transition-all font-semibold text-xs text-gray-800 dark:text-gray-200"
                                    >
                                        All Departments
                                    </button>
                                    {DEPARTMENTS.slice(0, 10).map(dept => (
                                        <button
                                            key={dept.id}
                                            onClick={() => { setSelectedDepartment(dept.id); handleSearch(dept.id); }}
                                            className="p-2.5 text-left rounded-xl bg-gray-50 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-slate-700 border border-transparent hover:border-emerald-300 transition-all font-medium text-xs text-gray-800 dark:text-gray-200 truncate"
                                        >
                                            {dept.name}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button
                                onClick={() => handleSearch(selectedDepartment)}
                                className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 text-sm"
                            >
                                Browse All Available Specialists <ArrowRight size={16} />
                            </button>
                        </div>
                    )}

                    {/* STEP 2: Doctor List */}
                    {step === 2 && (
                        <div className="space-y-3">
                            <div className="flex items-center justify-between pb-2">
                                <button
                                    onClick={() => setStep(1)}
                                    className="text-xs font-bold text-emerald-600 dark:text-teal-400 hover:underline"
                                >
                                    ← Back to Departments
                                </button>
                                <span className="text-xs text-gray-400">{doctors.length} Doctors</span>
                            </div>

                            {loading ? (
                                <p className="text-center py-10 text-gray-400">Finding verified doctors...</p>
                            ) : doctors.length === 0 ? (
                                <p className="text-center py-10 text-gray-400">No specialists found for this selection.</p>
                            ) : (
                                doctors.map(doc => (
                                    <div
                                        key={doc._id}
                                        className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/80 border border-gray-100 dark:border-slate-700/60 flex items-center justify-between hover:border-emerald-500 transition-all"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-lg">
                                                {doc.firstName[0]}
                                            </div>
                                            <div>
                                                <h4 className="font-bold text-sm text-gray-900 dark:text-white">
                                                    Dr. {doc.firstName} {doc.lastName}
                                                </h4>
                                                <p className="text-xs text-emerald-600 dark:text-teal-400 font-semibold">{doc.domain}</p>
                                                <span className="text-xs text-gray-400">{doc.experience || '8+ Yrs'} • {doc.patientsTreated || '500+'} patients</span>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => { setSelectedDoctor(doc); setStep(3); }}
                                                className="px-3 py-1.5 text-xs font-semibold text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-slate-700 rounded-lg"
                                            >
                                                Details
                                            </button>
                                            <button
                                                onClick={() => handleSelectDoctor(doc)}
                                                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-sm"
                                            >
                                                Connect
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    )}

                    {/* STEP 3: Details */}
                    {step === 3 && selectedDoctor && (
                        <div className="space-y-4">
                            <button
                                onClick={() => setStep(2)}
                                className="text-xs font-bold text-emerald-600 dark:text-teal-400 hover:underline"
                            >
                                ← Back to Doctors
                            </button>

                            <div className="text-center py-2">
                                <div className="w-20 h-20 rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 font-bold text-3xl mx-auto flex items-center justify-center mb-3">
                                    {selectedDoctor.firstName[0]}
                                </div>
                                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                    Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}
                                </h3>
                                <p className="text-sm font-semibold text-emerald-600 dark:text-teal-400">{selectedDoctor.domain}</p>
                            </div>

                            <div className="bg-gray-50 dark:bg-slate-800 p-4 rounded-2xl text-sm space-y-2">
                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                    {selectedDoctor.about || 'Specialist dedicated to multidisciplinary rehabilitation, pain alleviation, and evidence-based patient progress.'}
                                </p>
                                <div className="flex items-center gap-4 text-xs text-gray-500 pt-2 border-t border-gray-200 dark:border-slate-700">
                                    <span><strong>Experience:</strong> {selectedDoctor.experience || '8+ Yrs'}</span>
                                    <span><strong>Treated:</strong> {selectedDoctor.patientsTreated || '500+'}</span>
                                    <span><strong>Success:</strong> {selectedDoctor.successRate || '98%'}</span>
                                </div>
                            </div>

                            <button
                                onClick={() => handleSelectDoctor(selectedDoctor)}
                                className="w-full py-3.5 bg-emerald-600 text-white rounded-2xl font-bold text-sm shadow-md"
                            >
                                Proceed to Request Consultation
                            </button>
                        </div>
                    )}

                    {/* STEP 4: Connect Form */}
                    {step === 4 && selectedDoctor && (
                        <div className="space-y-4">
                            {status === 'success' ? (
                                <div className="flex flex-col items-center justify-center py-12 space-y-3">
                                    <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                                        <CheckCircle size={36} />
                                    </div>
                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">Request Sent!</h3>
                                    <p className="text-sm text-gray-500 text-center max-w-sm">{feedbackMessage}</p>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center gap-3 p-3.5 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-100 dark:border-emerald-900/50">
                                        <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold">
                                            {selectedDoctor.firstName[0]}
                                        </div>
                                        <div>
                                            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider">{selectedDoctor.domain}</p>
                                            <p className="font-bold text-sm text-gray-900 dark:text-white">Dr. {selectedDoctor.firstName} {selectedDoctor.lastName}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-wider mb-2">
                                            Consultation Message
                                        </label>
                                        <textarea
                                            value={connectionMsg}
                                            onChange={(e) => setConnectionMsg(e.target.value)}
                                            rows={3}
                                            className="w-full p-3.5 border border-gray-200 dark:border-slate-700 rounded-2xl bg-gray-50 dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm resize-none"
                                            placeholder="Describe current symptoms, recent treatments, or rehabilitation goals..."
                                        />
                                    </div>

                                    {/* Select Past Medical Files to Share with Selected Doctor */}
                                    <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 space-y-2">
                                        <label className="block text-xs font-bold text-gray-700 dark:text-gray-200">
                                            Share Past Medical Documents with Dr. {selectedDoctor.lastName}
                                        </label>
                                        {patientDocs.length === 0 ? (
                                            <p className="text-[11px] text-gray-400">
                                                No uploaded medical documents yet. Upload PDF/JPG/DOCX reports in Medical History to share them here.
                                            </p>
                                        ) : (
                                            <div className="space-y-1.5 max-h-28 overflow-y-auto">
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

                                    {status === 'error' && (
                                        <div className="p-3 bg-red-50 dark:bg-red-950/50 text-red-600 dark:text-red-400 rounded-xl text-xs font-semibold">
                                            {feedbackMessage}
                                        </div>
                                    )}

                                    <div className="flex gap-3 pt-2">
                                        <button
                                            onClick={() => setStep(2)}
                                            className="flex-1 py-3 rounded-xl border border-gray-200 dark:border-slate-700 text-sm font-semibold text-gray-700 dark:text-gray-300"
                                        >
                                            Back
                                        </button>
                                        <button
                                            onClick={handleConnectSubmit}
                                            disabled={status === 'loading'}
                                            className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 text-sm flex items-center justify-center gap-2"
                                        >
                                            {status === 'loading' ? 'Submitting...' : 'Send Request'}
                                            <ArrowRight size={16} />
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default ConnectDoctorModal;
