import React, { useState, useEffect } from 'react';
import axios from 'axios';
import {
    Clock,
    Activity,
    HeartPulse,
    ShieldAlert,
    Pill,
    FileText,
    Plus,
    Printer,
    ChevronRight,
    AlertCircle,
    CheckCircle,
    Droplet,
    Thermometer,
    Scale,
    Trash2,
    X,
    Sparkles,
    Download,
    Upload,
    Eye,
    Stethoscope,
    Share2,
    Users,
    Check,
    Copy,
    Edit3
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const History = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState('clinical'); // 'clinical', 'medications', 'vitals', 'documents', 'programs'
    const [loading, setLoading] = useState(true);
    const [medicalHistory, setMedicalHistory] = useState(null);
    const [programHistory, setProgramHistory] = useState([]);
    const [myDoctors, setMyDoctors] = useState([]);
    const [userData, setUserData] = useState(null);

    // Modals
    const [isVitalsModalOpen, setIsVitalsModalOpen] = useState(false);
    const [isAddRecordModalOpen, setIsAddRecordModalOpen] = useState(false);
    const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);
    const [emergencyInfoCopied, setEmergencyInfoCopied] = useState(false);
    const [shareModalDoc, setShareModalDoc] = useState(null);

    // Document Upload State
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadDoctors, setUploadDoctors] = useState([]);
    const [shareWithAll, setShareWithAll] = useState(false);
    const [uploadingDoc, setUploadingDoc] = useState(false);

    // Medication Daily Dosage Update State
    const [editingMedId, setEditingMedId] = useState(null);
    const [medEditForm, setMedEditForm] = useState({ dosage: '', frequency: '', instructions: '' });
    const [doseLogForm, setDoseLogForm] = useState({}); // keyed by medId: { timeSlot, dosageTaken, note }
    const [savingMedId, setSavingMedId] = useState(null);

    // Share modal state
    const [shareSelectedDocs, setShareSelectedDocs] = useState([]);
    const [shareModalAll, setShareModalAll] = useState(false);

    // Vitals Form state
    const [vitalsForm, setVitalsForm] = useState({
        bloodPressureSys: '',
        bloodPressureDia: '',
        heartRate: '',
        spO2: '',
        bloodSugar: '',
        temperature: '',
        weight: '',
        note: ''
    });

    const [recordCategory, setRecordCategory] = useState('allergies');
    const [recordForm, setRecordForm] = useState({
        name: '',
        category: 'Medication',
        severity: 'Moderate',
        reaction: '',
        dateIdentified: '',
        condition: '',
        diagnosedYear: '',
        status: 'Active',
        treatmentNotes: '',
        dosage: '',
        frequency: '',
        prescribedBy: '',
        startDate: '',
        instructions: '',
        procedure: '',
        hospital: '',
        date: '',
        surgeon: '',
        outcomeNotes: '',
        title: '',
        notes: ''
    });

    const fetchAllData = async () => {
        try {
            const token = localStorage.getItem('token');
            const userStr = localStorage.getItem('user');
            if (userStr) setUserData(JSON.parse(userStr));

            const headers = { 'x-auth-token': token };

            const [medRes, progRes, docsRes] = await Promise.allSettled([
                axios.get('http://localhost:5001/api/patient/medical-history', { headers }),
                axios.get('http://localhost:5001/api/doctors/history', { headers }),
                axios.get('http://localhost:5001/api/patient/my-doctors', { headers })
            ]);

            if (medRes.status === 'fulfilled') {
                setMedicalHistory(medRes.value.data);
            }
            if (progRes.status === 'fulfilled') {
                setProgramHistory(progRes.value.data);
            }
            if (docsRes.status === 'fulfilled') {
                setMyDoctors(docsRes.value.data || []);
            }
        } catch (err) {
            console.error('Error fetching history:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);

    const copyEmergencyInfo = async () => {
        const allergies = medicalHistory?.allergies?.length
            ? medicalHistory.allergies.map(item => `${item.name}${item.reaction ? ` (${item.reaction})` : ''}`).join(', ')
            : 'None listed';
        const medications = medicalHistory?.currentMedications?.filter(item => item.active)
            .map(item => `${item.name}${item.dosage ? ` — ${item.dosage}` : ''}`);
        const contact = medicalHistory?.emergencyContact;
        const summary = [
            'MEDICAL EMERGENCY INFO',
            `Patient: ${[userData?.firstName, userData?.lastName].filter(Boolean).join(' ') || 'Not listed'}`,
            `Patient ID: ${userData?.patientId || 'Not listed'}`,
            `Blood group: ${medicalHistory?.bloodGroup || 'Not listed'}`,
            `Emergency contact: ${contact?.name || 'Not listed'}${contact?.phone ? ` — ${contact.phone}` : ''}`,
            `Allergies: ${allergies}`,
            `Active medications: ${medications?.length ? medications.join(', ') : 'None listed'}`
        ].join('\n');

        try {
            await navigator.clipboard.writeText(summary);
            setEmergencyInfoCopied(true);
            window.setTimeout(() => setEmergencyInfoCopied(false), 2000);
        } catch {
            alert('Could not copy emergency information. Please check clipboard permissions.');
        }
    };

    const handleLogVitals = async (e) => {
        e.preventDefault();
        try {
            const token = localStorage.getItem('token');
            const res = await axios.post('http://localhost:5001/api/patient/medical-history/vitals', vitalsForm, {
                headers: { 'x-auth-token': token }
            });
            setMedicalHistory(res.data);
            setIsVitalsModalOpen(false);
            setVitalsForm({
                bloodPressureSys: '',
                bloodPressureDia: '',
                heartRate: '',
                spO2: '',
                bloodSugar: '',
                temperature: '',
                weight: '',
                note: ''
            });
        } catch (err) {
            alert('Failed to log vitals: ' + (err.response?.data?.msg || err.message));
        }
    };

    const handleFileSelect = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const ext = file.name.split('.').pop().toLowerCase();
        if (!['pdf', 'jpg', 'jpeg', 'docx'].includes(ext)) {
            alert('Invalid file format. Please choose a PDF, JPG, JPEG, or DOCX file.');
            e.target.value = '';
            return;
        }
        setSelectedFile(file);
        if (!recordForm.title) {
            setRecordForm(prev => ({ ...prev, title: file.name.replace(/\.[^/.]+$/, '') }));
        }
    };

    const toggleDoctorSelection = (docId) => {
        setUploadDoctors(prev =>
            prev.includes(docId) ? prev.filter(id => id !== docId) : [...prev, docId]
        );
    };

    const handleAddRecord = async (e) => {
        e.preventDefault();
        const token = localStorage.getItem('token');

        if (recordCategory === 'documents') {
            if (!selectedFile) {
                alert('Please upload a medical document file in PDF, JPG, JPEG, or DOCX format.');
                return;
            }

            setUploadingDoc(true);
            try {
                const formData = new FormData();
                formData.append('file', selectedFile);
                formData.append('title', recordForm.title || selectedFile.name);
                formData.append('category', recordForm.category || 'Lab Report');
                formData.append('notes', recordForm.notes || '');
                formData.append('sharedWithDoctors', JSON.stringify(uploadDoctors));
                formData.append('shareWithAllConnected', String(shareWithAll));

                const res = await axios.post('http://localhost:5001/api/patient/medical-history/upload-document', formData, {
                    headers: { 'x-auth-token': token }
                });
                setMedicalHistory(res.data);
                setIsAddRecordModalOpen(false);
                setSelectedFile(null);
                setUploadDoctors([]);
                setShareWithAll(false);
                setRecordForm(prev => ({ ...prev, title: '', notes: '' }));
            } catch (err) {
                alert('Upload failed: ' + (err.response?.data?.msg || err.message));
            } finally {
                setUploadingDoc(false);
            }
            return;
        }

        try {
            let data = {};

            if (recordCategory === 'allergies') {
                data = {
                    name: recordForm.name,
                    category: recordForm.category,
                    severity: recordForm.severity,
                    reaction: recordForm.reaction,
                    dateIdentified: recordForm.dateIdentified
                };
            } else if (recordCategory === 'chronicConditions') {
                data = {
                    condition: recordForm.condition,
                    diagnosedYear: recordForm.diagnosedYear,
                    status: recordForm.status,
                    treatmentNotes: recordForm.treatmentNotes
                };
            } else if (recordCategory === 'currentMedications') {
                data = {
                    name: recordForm.name,
                    dosage: recordForm.dosage,
                    frequency: recordForm.frequency,
                    prescribedBy: recordForm.prescribedBy,
                    startDate: recordForm.startDate,
                    instructions: recordForm.instructions,
                    active: true
                };
            } else if (recordCategory === 'pastSurgeries') {
                data = {
                    procedure: recordForm.procedure,
                    hospital: recordForm.hospital,
                    date: recordForm.date,
                    surgeon: recordForm.surgeon,
                    outcomeNotes: recordForm.outcomeNotes
                };
            }

            const res = await axios.post('http://localhost:5001/api/patient/medical-history/record', {
                category: recordCategory,
                data
            }, {
                headers: { 'x-auth-token': token }
            });

            setMedicalHistory(res.data);
            setIsAddRecordModalOpen(false);
        } catch (err) {
            alert('Failed to add record: ' + (err.response?.data?.msg || err.message));
        }
    };

    const handleDeleteRecord = async (category, recordId) => {
        if (!window.confirm('Are you sure you want to remove this record?')) return;
        try {
            const token = localStorage.getItem('token');
            const res = await axios.delete(`http://localhost:5001/api/patient/medical-history/record/${category}/${recordId}`, {
                headers: { 'x-auth-token': token }
            });
            setMedicalHistory(res.data);
        } catch (err) {
            alert('Failed to delete record: ' + (err.response?.data?.msg || err.message));
        }
    };

    const openShareModal = (doc) => {
        setShareModalDoc(doc);
        setShareSelectedDocs(Array.isArray(doc.sharedWithDoctors) ? doc.sharedWithDoctors : []);
        setShareModalAll(Boolean(doc.shareWithAllConnected));
    };

    const handleSaveDocShare = async () => {
        if (!shareModalDoc) return;
        try {
            const token = localStorage.getItem('token');
            const res = await axios.put(`http://localhost:5001/api/patient/medical-history/document/${shareModalDoc._id}/share`, {
                sharedWithDoctors: shareSelectedDocs,
                shareWithAllConnected: shareModalAll
            }, {
                headers: { 'x-auth-token': token }
            });
            setMedicalHistory(res.data);
            setShareModalDoc(null);
        } catch (err) {
            alert('Failed to update document access: ' + (err.response?.data?.msg || err.message));
        }
    };

    const handleSaveMedicationEdit = async (medId) => {
        setSavingMedId(medId);
        try {
            const token = localStorage.getItem('token');
            const res = await axios.put(`http://localhost:5001/api/patient/medical-history/medication/${medId}/dosage`, {
                dosage: medEditForm.dosage,
                frequency: medEditForm.frequency,
                instructions: medEditForm.instructions
            }, {
                headers: { 'x-auth-token': token }
            });
            setMedicalHistory(res.data);
            setEditingMedId(null);
        } catch (err) {
            alert('Failed to update medication dosage: ' + (err.response?.data?.msg || err.message));
        } finally {
            setSavingMedId(null);
        }
    };

    const handleLogDailyDose = async (med, takenStatus = true) => {
        setSavingMedId(med._id);
        try {
            const token = localStorage.getItem('token');
            const currentInput = doseLogForm[med._id] || {};
            const today = new Date().toISOString().split('T')[0];

            const res = await axios.put(`http://localhost:5001/api/patient/medical-history/medication/${med._id}/dosage`, {
                dosage: currentInput.dosageTaken || med.dosage,
                logEntry: {
                    date: today,
                    timeSlot: currentInput.timeSlot || 'Morning',
                    dosageTaken: currentInput.dosageTaken || med.dosage,
                    taken: takenStatus,
                    note: currentInput.note || ''
                }
            }, {
                headers: { 'x-auth-token': token }
            });
            setMedicalHistory(res.data);
        } catch (err) {
            alert('Failed to log daily dosage: ' + (err.response?.data?.msg || err.message));
        } finally {
            setSavingMedId(null);
        }
    };

    const getSeverityBadge = (severity) => {
        switch (severity) {
            case 'Critical': return 'bg-red-100 text-red-800 dark:bg-red-950/60 dark:text-red-300 border-red-300';
            case 'Severe': return 'bg-rose-100 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300 border-rose-300';
            case 'Moderate': return 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border-amber-300';
            default: return 'bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-300 border-teal-200';
        }
    };

    const getStatusColor = (status) => {
        switch (status) {
            case 'completed': return 'bg-green-100 text-green-700 dark:bg-green-950/40 dark:text-green-300';
            case 'declined': return 'bg-red-100 text-red-700 dark:bg-red-950/40 dark:text-red-300';
            case 'archived': return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300';
            default: return 'bg-gray-100 text-gray-700';
        }
    };

    const getFileExt = (doc) => {
        const name = doc.originalName || doc.fileUrl || '';
        const parts = name.split('.');
        return parts.length > 1 ? parts.pop().toUpperCase() : 'DOC';
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-full py-24 text-gray-400">
                <Activity className="animate-spin mr-2" /> Loading medical history...
            </div>
        );
    }

    const latestVitals = medicalHistory?.vitalsHistory?.[0] || null;
    const todayDateStr = new Date().toISOString().split('T')[0];

    return (
        <div className="max-w-6xl mx-auto py-6 space-y-8 pb-20">
            {/* Header & Medical ID Passport Card */}
            <div className="relative rounded-3xl bg-gradient-to-r from-slate-900 via-emerald-950 to-slate-900 text-white p-6 md:p-8 shadow-xl border border-slate-800 overflow-hidden">
                <div className="absolute right-0 top-0 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-teal-400 to-emerald-600 text-white flex items-center justify-center font-bold text-2xl shadow-lg shadow-emerald-500/20">
                            {userData?.firstName ? userData.firstName[0] : 'P'}
                        </div>
                        <div>
                            <div className="flex items-center gap-2 mb-1">
                                <span className="px-2.5 py-0.5 rounded-full bg-teal-500/20 text-teal-300 border border-teal-500/30 text-xs font-bold uppercase tracking-wider">
                                    MediTrack Health Passport
                                </span>
                                <span className="text-xs text-slate-400 font-mono">
                                    ID: {userData?.patientId || 'MT-P-482019'}
                                </span>
                            </div>
                            <h1 className="text-2xl md:text-3xl font-extrabold text-white">
                                {userData?.firstName} {userData?.lastName}
                            </h1>
                            <p className="text-xs md:text-sm text-slate-300 mt-0.5">
                                Blood Group: <span className="font-bold text-teal-300">{medicalHistory?.bloodGroup || 'O+'}</span> • Emergency: <span className="text-slate-300">{medicalHistory?.emergencyContact?.name || 'Sarah Jenkins'} ({medicalHistory?.emergencyContact?.phone || '+1 555-0192'})</span>
                            </p>
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        <button
                            onClick={() => setIsVitalsModalOpen(true)}
                            className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs md:text-sm shadow-md transition-all flex items-center gap-1.5"
                        >
                            <HeartPulse size={16} /> Log Vitals
                        </button>
                        <button
                            onClick={() => { setRecordCategory('documents'); setIsAddRecordModalOpen(true); }}
                            className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs md:text-sm shadow-md transition-all flex items-center gap-1.5"
                        >
                            <Upload size={16} /> Upload Medical File
                        </button>
                        <button
                            onClick={() => { setRecordCategory('allergies'); setIsAddRecordModalOpen(true); }}
                            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs md:text-sm shadow-md transition-all flex items-center gap-1.5"
                        >
                            <Plus size={16} /> Add Clinical Record
                        </button>
                        <button
                            onClick={() => setIsPrintModalOpen(true)}
                            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-bold text-xs md:text-sm transition-all flex items-center gap-1.5"
                        >
                            <Printer size={16} /> Export Summary
                        </button>
                        <button
                            onClick={copyEmergencyInfo}
                            className="px-4 py-2.5 rounded-xl bg-white text-slate-900 hover:bg-teal-50 font-bold text-xs md:text-sm transition-all flex items-center gap-1.5"
                        >
                            {emergencyInfoCopied ? <Check size={16} /> : <Copy size={16} />}
                            {emergencyInfoCopied ? 'Copied' : 'Copy Emergency Info'}
                        </button>
                    </div>
                </div>

                {/* Quick Metrics Bar */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-800/80">
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                        <span className="text-xs text-slate-400 block">Active Allergies</span>
                        <span className="text-lg font-bold text-rose-400 flex items-center gap-1.5 mt-0.5">
                            <ShieldAlert size={16} />
                            {medicalHistory?.allergies?.length || 0} Listed
                        </span>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                        <span className="text-xs text-slate-400 block">Uploaded Reports</span>
                        <span className="text-lg font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
                            <FileText size={16} />
                            {medicalHistory?.documents?.length || 0} Files
                        </span>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                        <span className="text-xs text-slate-400 block">Active Prescriptions</span>
                        <span className="text-lg font-bold text-teal-400 flex items-center gap-1.5 mt-0.5">
                            <Pill size={16} />
                            {medicalHistory?.currentMedications?.filter(m => m.active)?.length || 0} Active
                        </span>
                    </div>
                    <div className="bg-white/5 rounded-2xl p-3 border border-white/10">
                        <span className="text-xs text-slate-400 block">Latest Blood Pressure</span>
                        <span className="text-lg font-bold text-emerald-300 flex items-center gap-1.5 mt-0.5">
                            <HeartPulse size={16} />
                            {latestVitals?.bloodPressureSys != null && latestVitals?.bloodPressureDia != null
                                ? `${latestVitals.bloodPressureSys}/${latestVitals.bloodPressureDia} mmHg`
                                : 'Not recorded'}
                        </span>
                    </div>
                </div>
            </div>

            {/* Navigation Tabs */}
            <div className="flex items-center gap-2 border-b border-gray-200 dark:border-slate-800 pb-2 overflow-x-auto">
                {[
                    { id: 'clinical', label: 'Clinical Profile & Allergies', icon: ShieldAlert },
                    { id: 'medications', label: 'Daily Medications & Dosage', icon: Pill },
                    { id: 'documents', label: 'Medical Reports & Uploads', icon: FileText },
                    { id: 'vitals', label: 'Vitals & Biometrics Log', icon: HeartPulse },
                    { id: 'programs', label: 'Past Care Programs', icon: Clock }
                ].map(tab => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`flex items-center gap-2 px-4 py-2.5 rounded-2xl font-bold text-xs md:text-sm whitespace-nowrap transition-all ${
                            activeTab === tab.id
                                ? 'bg-emerald-600 text-white shadow-md shadow-emerald-500/20'
                                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-800'
                        }`}
                    >
                        <tab.icon size={16} />
                        <span>{tab.label}</span>
                    </button>
                ))}
            </div>

            {/* TAB 1: Clinical Profile */}
            {activeTab === 'clinical' && (
                <div className="space-y-6">
                    {/* Doctor Suggestions & Clinical Notes Banner */}
                    {medicalHistory?.clinicalNotes?.length > 0 && (
                        <div className="bg-emerald-50/70 dark:bg-emerald-950/30 rounded-3xl p-6 border border-emerald-200 dark:border-emerald-900/60 space-y-3">
                            <h3 className="font-bold text-base text-emerald-900 dark:text-teal-300 flex items-center gap-2">
                                <Stethoscope size={18} /> Doctor Suggestions & Consultation Notes
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {medicalHistory.clinicalNotes.map((cn, idx) => (
                                    <div key={idx} className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-emerald-100 dark:border-slate-800 shadow-sm">
                                        <div className="flex items-center justify-between text-xs mb-1">
                                            <span className="font-bold text-emerald-600 dark:text-teal-400">
                                                {cn.doctorName} • {cn.doctorDepartment}
                                            </span>
                                            <span className="text-gray-400">{new Date(cn.date).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">{cn.note}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Allergies Card */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                    <ShieldAlert className="text-rose-500" size={20} />
                                    Known Allergies & Drug Sensitivities
                                </h3>
                                <button
                                    onClick={() => { setRecordCategory('allergies'); setIsAddRecordModalOpen(true); }}
                                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg text-emerald-600 text-xs font-bold flex items-center gap-1"
                                >
                                    <Plus size={14} /> Add
                                </button>
                            </div>

                            {medicalHistory?.allergies?.length === 0 ? (
                                <p className="text-xs text-gray-400 py-4 text-center">No allergies registered.</p>
                            ) : (
                                <div className="space-y-3">
                                    {medicalHistory?.allergies?.map((item) => (
                                        <div key={item._id} className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-700/60 flex items-start justify-between">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-gray-900 dark:text-white">{item.name}</span>
                                                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border ${getSeverityBadge(item.severity)}`}>
                                                        {item.severity}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Category: {item.category} • Reaction: {item.reaction || 'Unspecified'}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteRecord('allergies', item._id)}
                                                className="text-gray-400 hover:text-red-500 p-1"
                                                title="Delete Allergy"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Chronic Conditions */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                    <Activity className="text-amber-500" size={20} />
                                    Chronic Conditions & Diagnoses
                                </h3>
                                <button
                                    onClick={() => { setRecordCategory('chronicConditions'); setIsAddRecordModalOpen(true); }}
                                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg text-emerald-600 text-xs font-bold flex items-center gap-1"
                                >
                                    <Plus size={14} /> Add
                                </button>
                            </div>

                            {medicalHistory?.chronicConditions?.length === 0 ? (
                                <p className="text-xs text-gray-400 py-4 text-center">No chronic conditions recorded.</p>
                            ) : (
                                <div className="space-y-3">
                                    {medicalHistory?.chronicConditions?.map((item) => (
                                        <div key={item._id} className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-700/60 flex items-start justify-between">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-gray-900 dark:text-white">{item.condition}</span>
                                                    <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                                                        {item.status}
                                                    </span>
                                                </div>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Diagnosed: {item.diagnosedYear || 'N/A'} • {item.treatmentNotes || 'Under monitoring'}
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => handleDeleteRecord('chronicConditions', item._id)}
                                                className="text-gray-400 hover:text-red-500 p-1"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Current Medications Summary */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                    <Pill className="text-teal-500" size={20} />
                                    Current Medications & Prescriptions
                                </h3>
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => setActiveTab('medications')}
                                        className="px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-cyan-950/40 text-cyan-700 dark:text-teal-300 text-xs font-bold"
                                    >
                                        Update Daily Dosage
                                    </button>
                                    <button
                                        onClick={() => { setRecordCategory('currentMedications'); setIsAddRecordModalOpen(true); }}
                                        className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg text-emerald-600 text-xs font-bold flex items-center gap-1"
                                    >
                                        <Plus size={14} /> Add
                                    </button>
                                </div>
                            </div>

                            {medicalHistory?.currentMedications?.length === 0 ? (
                                <p className="text-xs text-gray-400 py-4 text-center">No medications logged.</p>
                            ) : (
                                <div className="space-y-3">
                                    {medicalHistory?.currentMedications?.map((item) => (
                                        <div key={item._id} className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-700/60 flex items-start justify-between">
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <span className="font-bold text-sm text-gray-900 dark:text-white">{item.name}</span>
                                                    <span className="text-xs font-bold text-teal-600 dark:text-teal-400">({item.dosage})</span>
                                                </div>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {item.frequency} • Prescribed by: {item.prescribedBy || 'Physician'}
                                                </p>
                                                {item.instructions && (
                                                    <p className="text-[11px] text-gray-400 mt-0.5 italic">{item.instructions}</p>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => handleDeleteRecord('currentMedications', item._id)}
                                                className="text-gray-400 hover:text-red-500 p-1"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Past Surgeries & Procedures */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm space-y-4">
                            <div className="flex items-center justify-between">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                    <Stethoscope className="text-emerald-500" size={20} />
                                    Past Surgeries & Medical Procedures
                                </h3>
                                <button
                                    onClick={() => { setRecordCategory('pastSurgeries'); setIsAddRecordModalOpen(true); }}
                                    className="p-1.5 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-lg text-emerald-600 text-xs font-bold flex items-center gap-1"
                                >
                                    <Plus size={14} /> Add
                                </button>
                            </div>

                            {medicalHistory?.pastSurgeries?.length === 0 ? (
                                <p className="text-xs text-gray-400 py-4 text-center">No surgeries on record.</p>
                            ) : (
                                <div className="space-y-3">
                                    {medicalHistory?.pastSurgeries?.map((item) => (
                                        <div key={item._id} className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800/60 border border-gray-100 dark:border-slate-700/60 flex items-start justify-between">
                                            <div>
                                                <span className="font-bold text-sm text-gray-900 dark:text-white block">{item.procedure}</span>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    {item.hospital} • {item.date} • Surgeon: {item.surgeon || 'Attending Surgeon'}
                                                </p>
                                                {item.outcomeNotes && (
                                                    <p className="text-[11px] text-gray-400 mt-0.5">{item.outcomeNotes}</p>
                                                )}
                                            </div>
                                            <button
                                                onClick={() => handleDeleteRecord('pastSurgeries', item._id)}
                                                className="text-gray-400 hover:text-red-500 p-1"
                                            >
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 2: Daily Medications & Dosage Tracker */}
            {activeTab === 'medications' && (
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm">
                        <div>
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                <Pill className="text-teal-500" /> Daily Medication & Dosage Tracker
                            </h3>
                            <p className="text-xs text-gray-500 mt-1">
                                Update your daily medication dosage, mark doses taken for today ({todayDateStr}), and share real-time adherence with your doctors.
                            </p>
                        </div>
                        <button
                            onClick={() => { setRecordCategory('currentMedications'); setIsAddRecordModalOpen(true); }}
                            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap"
                        >
                            <Plus size={15} /> Add New Medication
                        </button>
                    </div>

                    {medicalHistory?.currentMedications?.length === 0 ? (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-gray-100 dark:border-slate-800 shadow-sm">
                            <Pill size={36} className="mx-auto text-gray-400 mb-3" />
                            <h4 className="font-bold text-gray-900 dark:text-white">No medications added yet</h4>
                            <p className="text-xs text-gray-500 mt-1 mb-4">Add your active medications or wait for your appointed specialist to suggest one.</p>
                            <button
                                onClick={() => { setRecordCategory('currentMedications'); setIsAddRecordModalOpen(true); }}
                                className="px-5 py-2.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                            >
                                Add Medication
                            </button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            {medicalHistory.currentMedications.map(med => {
                                const todayLogs = (med.dailyLogs || []).filter(l => l.date === todayDateStr);
                                const isTakenToday = todayLogs.some(l => l.taken);
                                const inputState = doseLogForm[med._id] || {
                                    timeSlot: 'Morning',
                                    dosageTaken: med.dosage || '',
                                    note: ''
                                };

                                return (
                                    <div key={med._id} className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm space-y-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <h4 className="font-extrabold text-lg text-gray-900 dark:text-white">{med.name}</h4>
                                                    <span className="px-2.5 py-0.5 rounded-full bg-teal-50 dark:bg-cyan-950/50 text-cyan-700 dark:text-teal-300 text-xs font-bold border border-cyan-200 dark:border-cyan-900">
                                                        {med.dosage || 'Standard Dose'}
                                                    </span>
                                                    {isTakenToday ? (
                                                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 text-[11px] font-bold flex items-center gap-1">
                                                            <CheckCircle size={12} /> Logged Today
                                                        </span>
                                                    ) : (
                                                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 text-[11px] font-bold">
                                                            Pending Today
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-xs text-gray-500 mt-1">
                                                    Frequency: <strong className="text-gray-700 dark:text-gray-300">{med.frequency || 'Daily'}</strong> • Prescribed by: {med.prescribedBy || 'Physician'}
                                                </p>
                                                {med.instructions && (
                                                    <p className="text-xs text-gray-400 italic mt-0.5">{med.instructions}</p>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-1">
                                                <button
                                                    onClick={() => {
                                                        setEditingMedId(editingMedId === med._id ? null : med._id);
                                                        setMedEditForm({
                                                            dosage: med.dosage || '',
                                                            frequency: med.frequency || '',
                                                            instructions: med.instructions || ''
                                                        });
                                                    }}
                                                    className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl text-emerald-600 dark:text-teal-400 text-xs font-bold flex items-center gap-1"
                                                    title="Edit Dosage Plan"
                                                >
                                                    <Edit3 size={14} /> Edit
                                                </button>
                                                <button
                                                    onClick={() => handleDeleteRecord('currentMedications', med._id)}
                                                    className="p-2 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl text-gray-400 hover:text-red-500"
                                                    title="Remove Medication"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Inline Dosage Schedule Editor */}
                                        {editingMedId === med._id && (
                                            <div className="p-4 rounded-2xl bg-emerald-50/70 dark:bg-slate-800 border border-emerald-200 dark:border-slate-700 space-y-3">
                                                <p className="text-xs font-bold text-emerald-700 dark:text-teal-400 uppercase tracking-wider">Update Prescribed Dosage Plan</p>
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 block mb-1">Daily Dosage</label>
                                                        <input
                                                            type="text"
                                                            value={medEditForm.dosage}
                                                            onChange={(e) => setMedEditForm({ ...medEditForm, dosage: e.target.value })}
                                                            placeholder="e.g. 50mg / 2 Tablets"
                                                            className="w-full p-2 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 block mb-1">Frequency</label>
                                                        <input
                                                            type="text"
                                                            value={medEditForm.frequency}
                                                            onChange={(e) => setMedEditForm({ ...medEditForm, frequency: e.target.value })}
                                                            placeholder="e.g. Twice daily after meals"
                                                            className="w-full p-2 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                                                        />
                                                    </div>
                                                </div>
                                                <div>
                                                    <label className="text-[11px] font-bold text-gray-600 dark:text-gray-300 block mb-1">Instructions</label>
                                                    <input
                                                        type="text"
                                                        value={medEditForm.instructions}
                                                        onChange={(e) => setMedEditForm({ ...medEditForm, instructions: e.target.value })}
                                                        placeholder="e.g. Take with water"
                                                        className="w-full p-2 rounded-xl border border-gray-200 dark:border-slate-600 bg-white dark:bg-slate-900 text-xs"
                                                    />
                                                </div>
                                                <div className="flex justify-end gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() => setEditingMedId(null)}
                                                        className="px-3 py-1.5 text-xs font-semibold text-gray-500"
                                                    >
                                                        Cancel
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleSaveMedicationEdit(med._id)}
                                                        disabled={savingMedId === med._id}
                                                        className="px-4 py-1.5 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                                                    >
                                                        {savingMedId === med._id ? 'Saving...' : 'Save Plan'}
                                                    </button>
                                                </div>
                                            </div>
                                        )}

                                        {/* Daily Dosage Check-in Form */}
                                        <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700/60 space-y-3">
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase tracking-wider">
                                                    Update Today's Dosage Intake
                                                </span>
                                                <span className="text-[11px] text-gray-400">{todayDateStr}</span>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                                <select
                                                    value={inputState.timeSlot}
                                                    onChange={(e) => setDoseLogForm(prev => ({
                                                        ...prev,
                                                        [med._id]: { ...inputState, timeSlot: e.target.value }
                                                    }))}
                                                    className="p-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-semibold"
                                                >
                                                    <option value="Morning">Morning</option>
                                                    <option value="Afternoon">Afternoon</option>
                                                    <option value="Evening">Evening</option>
                                                    <option value="Night">Night</option>
                                                </select>

                                                <input
                                                    type="text"
                                                    value={inputState.dosageTaken}
                                                    onChange={(e) => setDoseLogForm(prev => ({
                                                        ...prev,
                                                        [med._id]: { ...inputState, dosageTaken: e.target.value }
                                                    }))}
                                                    placeholder="Dosage (e.g. 50mg)"
                                                    className="p-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                                                />

                                                <input
                                                    type="text"
                                                    value={inputState.note}
                                                    onChange={(e) => setDoseLogForm(prev => ({
                                                        ...prev,
                                                        [med._id]: { ...inputState, note: e.target.value }
                                                    }))}
                                                    placeholder="Optional note..."
                                                    className="p-2 rounded-xl border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                                                />
                                            </div>

                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleLogDailyDose(med, true)}
                                                    disabled={savingMedId === med._id}
                                                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                                                >
                                                    <Check size={14} /> Mark Taken & Update Dosage
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleLogDailyDose(med, false)}
                                                    disabled={savingMedId === med._id}
                                                    className="px-4 py-2 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-gray-200 rounded-xl text-xs font-bold transition-all"
                                                >
                                                    Skipped
                                                </button>
                                            </div>
                                        </div>

                                        {/* Recent Daily Logs */}
                                        {med.dailyLogs && med.dailyLogs.length > 0 && (
                                            <div className="space-y-1.5 pt-1">
                                                <span className="text-[11px] font-bold text-gray-400 uppercase tracking-wider block">Recent Dosage Updates</span>
                                                <div className="max-h-28 overflow-y-auto space-y-1 pr-1">
                                                    {med.dailyLogs.slice(0, 5).map((log, idx) => (
                                                        <div key={idx} className="flex items-center justify-between text-xs px-3 py-1.5 rounded-xl bg-gray-50 dark:bg-slate-800/50">
                                                            <span className="text-gray-600 dark:text-gray-300">
                                                                <strong>{log.date}</strong> ({log.timeSlot}) — {log.dosageTaken}
                                                                {log.note ? ` • ${log.note}` : ''}
                                                            </span>
                                                            <span className={`font-bold ${log.taken ? 'text-emerald-600' : 'text-amber-600'}`}>
                                                                {log.taken ? 'Taken' : 'Skipped'}
                                                            </span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </div>
            )}

            {/* TAB 3: Reports & Documents */}
            {activeTab === 'documents' && (
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-6 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm">
                        <div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Past Medical Files & Diagnostics</h3>
                            <p className="text-xs text-gray-500 mt-0.5">
                                Upload past medical reports in <strong>PDF, JPG, JPEG, or DOCX</strong> format and choose which specific doctors can access them.
                            </p>
                        </div>
                        <button
                            onClick={() => { setRecordCategory('documents'); setIsAddRecordModalOpen(true); }}
                            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 whitespace-nowrap shadow-md"
                        >
                            <Upload size={15} /> Upload Medical File
                        </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                        {medicalHistory?.documents?.map(doc => {
                            const sharedDoctorNames = (doc.sharedWithDoctors || []).map(docId => {
                                const found = myDoctors.find(d => d.doctorId === docId);
                                return found ? `Dr. ${found.firstName} ${found.lastName}` : 'Appointed Specialist';
                            });

                            return (
                                <div key={doc._id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col justify-between space-y-4">
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold uppercase bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-teal-400">
                                                {doc.category}
                                            </span>
                                            <div className="flex items-center gap-1.5">
                                                <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-[10px] font-extrabold">
                                                    {getFileExt(doc)}
                                                </span>
                                                <span className="text-[11px] text-gray-400">
                                                    {new Date(doc.date).toLocaleDateString()}
                                                </span>
                                            </div>
                                        </div>

                                        <h4 className="font-bold text-sm text-gray-900 dark:text-white line-clamp-2">
                                            {doc.title}
                                        </h4>
                                        {doc.originalName && (
                                            <p className="text-[11px] text-gray-400 truncate font-mono">{doc.originalName}</p>
                                        )}
                                        <p className="text-xs text-gray-500 line-clamp-2">
                                            {doc.notes || 'Uploaded past medical record.'}
                                        </p>

                                        {/* Doctor Access Indicator */}
                                        <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700/60 text-[11px]">
                                            <span className="font-bold text-gray-700 dark:text-gray-300 flex items-center gap-1 mb-0.5">
                                                <Users size={12} className="text-emerald-500" /> Doctor Access:
                                            </span>
                                            {doc.shareWithAllConnected ? (
                                                <span className="text-emerald-600 font-semibold">All connected appointment doctors</span>
                                            ) : sharedDoctorNames.length > 0 ? (
                                                <span className="text-emerald-600 dark:text-teal-400 font-semibold">
                                                    {sharedDoctorNames.join(', ')}
                                                </span>
                                            ) : (
                                                <span className="text-amber-600 font-medium">Private (Select a doctor or share during appointment)</span>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-slate-800 gap-2">
                                        {doc.fileUrl ? (
                                            <a
                                                href={`http://localhost:5001${doc.fileUrl}`}
                                                target="_blank"
                                                rel="noreferrer"
                                                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-teal-400 hover:underline"
                                            >
                                                <Eye size={14} /> Open / Download
                                            </a>
                                        ) : (
                                            <span className="text-xs text-gray-400">Record entry</span>
                                        )}

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                onClick={() => openShareModal(doc)}
                                                className="px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-teal-400 text-[11px] font-bold hover:bg-emerald-100 flex items-center gap-1"
                                                title="Choose which doctors can access this file"
                                            >
                                                <Share2 size={12} /> Access
                                            </button>
                                            <button
                                                onClick={() => handleDeleteRecord('documents', doc._id)}
                                                className="text-gray-400 hover:text-red-500 p-1"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* TAB 4: Vitals & Health Metrics */}
            {activeTab === 'vitals' && (
                <div className="space-y-6">
                    {/* Visual Vitals KPI Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm text-center">
                            <HeartPulse className="mx-auto text-rose-500 mb-2" size={24} />
                            <span className="text-xs text-gray-400 block font-medium">Blood Pressure</span>
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                                    {latestVitals?.bloodPressureSys != null && latestVitals?.bloodPressureDia != null
                                    ? `${latestVitals.bloodPressureSys}/${latestVitals.bloodPressureDia}`
                                        : '—'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">mmHg</span>
                        </div>

                        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm text-center">
                            <Activity className="mx-auto text-emerald-500 mb-2" size={24} />
                            <span className="text-xs text-gray-400 block font-medium">Heart Rate</span>
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                                {latestVitals?.heartRate ?? '—'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">BPM</span>
                        </div>

                        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm text-center">
                            <Droplet className="mx-auto text-teal-500 mb-2" size={24} />
                            <span className="text-xs text-gray-400 block font-medium">Oxygen (SpO2)</span>
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                                {latestVitals?.spO2 != null ? `${latestVitals.spO2}%` : '—'}
                            </span>
                            <span className="text-[10px] text-gray-400 font-medium block">Latest recorded</span>
                        </div>

                        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm text-center">
                            <Sparkles className="mx-auto text-amber-500 mb-2" size={24} />
                            <span className="text-xs text-gray-400 block font-medium">Blood Glucose</span>
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                                {latestVitals?.bloodSugar ?? '—'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">mg/dL (Fasting)</span>
                        </div>

                        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm text-center">
                            <Thermometer className="mx-auto text-orange-500 mb-2" size={24} />
                            <span className="text-xs text-gray-400 block font-medium">Body Temp</span>
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                                {latestVitals?.temperature != null ? `${latestVitals.temperature}°F` : '—'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">Oral Check</span>
                        </div>

                        <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 shadow-sm text-center">
                            <Scale className="mx-auto text-emerald-500 mb-2" size={24} />
                            <span className="text-xs text-gray-400 block font-medium">Weight</span>
                            <span className="text-lg font-bold text-gray-900 dark:text-white">
                                {latestVitals?.weight != null ? `${latestVitals.weight} kg` : '—'}
                            </span>
                            <span className="text-[10px] text-gray-400 block">Latest recorded</span>
                        </div>
                    </div>

                    {/* Vitals Log Table */}
                    <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 shadow-sm p-6">
                        <div className="flex items-center justify-between mb-4">
                            <div>
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Vitals History Log</h3>
                                <p className="text-xs text-gray-500">Track longitudinal vitals and trend stability</p>
                            </div>
                            <button
                                onClick={() => setIsVitalsModalOpen(true)}
                                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                            >
                                <Plus size={14} /> New Check-in
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead>
                                    <tr className="border-b border-gray-100 dark:border-slate-800 text-xs font-bold text-gray-400 uppercase">
                                        <th className="py-3 px-4">Date & Time</th>
                                        <th className="py-3 px-4">Blood Pressure</th>
                                        <th className="py-3 px-4">Heart Rate</th>
                                        <th className="py-3 px-4">SpO2</th>
                                        <th className="py-3 px-4">Blood Sugar</th>
                                        <th className="py-3 px-4">Temperature</th>
                                        <th className="py-3 px-4">Weight</th>
                                        <th className="py-3 px-4">Notes</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                                    {medicalHistory?.vitalsHistory?.map((v, idx) => (
                                        <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-slate-800/40">
                                            <td className="py-3 px-4 text-xs font-medium text-gray-900 dark:text-white whitespace-nowrap">
                                                {new Date(v.date).toLocaleDateString()} {new Date(v.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                            </td>
                                            <td className="py-3 px-4 font-bold text-rose-600">
                                                {v.bloodPressureSys && v.bloodPressureDia ? `${v.bloodPressureSys}/${v.bloodPressureDia} mmHg` : '—'}
                                            </td>
                                            <td className="py-3 px-4 text-emerald-600 font-semibold">{v.heartRate ? `${v.heartRate} bpm` : '—'}</td>
                                            <td className="py-3 px-4 text-teal-600 font-semibold">{v.spO2 ? `${v.spO2}%` : '—'}</td>
                                            <td className="py-3 px-4 text-amber-600 font-semibold">{v.bloodSugar ? `${v.bloodSugar} mg/dL` : '—'}</td>
                                            <td className="py-3 px-4 text-orange-600 font-semibold">{v.temperature ? `${v.temperature}°F` : '—'}</td>
                                            <td className="py-3 px-4 text-emerald-600 font-semibold">{v.weight ? `${v.weight} kg` : '—'}</td>
                                            <td className="py-3 px-4 text-xs text-gray-500 max-w-xs truncate">{v.note || 'Regular check'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            )}

            {/* TAB 5: Past Care Programs */}
            {activeTab === 'programs' && (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Past Doctor Programs & Consultations</h3>
                        <p className="text-xs text-gray-500">Historical rehabilitation and treatment plans</p>
                    </div>

                    {programHistory.length === 0 ? (
                        <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-gray-100 dark:border-slate-800 shadow-sm flex flex-col items-center">
                            <Clock size={32} className="text-gray-400 mb-3" />
                            <h4 className="font-bold text-gray-900 dark:text-white">No ended programs</h4>
                            <p className="text-xs text-gray-500">Completed and archived care courses will appear here.</p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {programHistory.map(prog => (
                                <div
                                    key={prog.connectionId}
                                    onClick={() => navigate(`/dashboard/patient/program/${prog.connectionId}`)}
                                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-800 hover:border-emerald-500 cursor-pointer shadow-sm hover:shadow-md transition-all flex items-center justify-between group"
                                >
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-gray-300 flex items-center justify-center font-bold text-lg">
                                            {prog.doctor.firstName[0]}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-base text-gray-900 dark:text-white group-hover:text-emerald-600 transition-colors">
                                                Dr. {prog.doctor.firstName} {prog.doctor.lastName}
                                            </h4>
                                            <p className="text-xs text-emerald-600 dark:text-teal-400 font-semibold">{prog.doctor.domain}</p>
                                            <p className="text-xs text-gray-500 mt-0.5">Treated: {prog.problem}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <div className="text-right">
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getStatusColor(prog.status)}`}>
                                                {prog.status}
                                            </span>
                                            <span className="block text-[10px] text-gray-400 mt-1">
                                                Ended {new Date(prog.updatedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <ChevronRight size={18} className="text-gray-400 group-hover:text-emerald-600 transition-colors" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* MODAL 1: Log Vitals */}
            {isVitalsModalOpen && (
                <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-gray-100 dark:border-slate-800 space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-2">
                                <HeartPulse className="text-rose-500" /> Log Today's Vital Signs
                            </h3>
                            <button onClick={() => setIsVitalsModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={handleLogVitals} className="space-y-4">
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Systolic BP (mmHg)</label>
                                    <input
                                        type="number"
                                        placeholder="120"
                                        value={vitalsForm.bloodPressureSys}
                                        onChange={(e) => setVitalsForm({ ...vitalsForm, bloodPressureSys: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Diastolic BP (mmHg)</label>
                                    <input
                                        type="number"
                                        placeholder="80"
                                        value={vitalsForm.bloodPressureDia}
                                        onChange={(e) => setVitalsForm({ ...vitalsForm, bloodPressureDia: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Heart Rate (BPM)</label>
                                    <input
                                        type="number"
                                        placeholder="72"
                                        value={vitalsForm.heartRate}
                                        onChange={(e) => setVitalsForm({ ...vitalsForm, heartRate: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Oxygen Saturation (%)</label>
                                    <input
                                        type="number"
                                        placeholder="98"
                                        value={vitalsForm.spO2}
                                        onChange={(e) => setVitalsForm({ ...vitalsForm, spO2: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Blood Sugar (mg/dL)</label>
                                    <input
                                        type="number"
                                        placeholder="95"
                                        value={vitalsForm.bloodSugar}
                                        onChange={(e) => setVitalsForm({ ...vitalsForm, bloodSugar: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                    />
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Weight (kg)</label>
                                    <input
                                        type="number"
                                        step="0.1"
                                        placeholder="72.5"
                                        value={vitalsForm.weight}
                                        onChange={(e) => setVitalsForm({ ...vitalsForm, weight: e.target.value })}
                                        className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Observation / Note</label>
                                <input
                                    type="text"
                                    placeholder="e.g. Taken post-morning exercise"
                                    value={vitalsForm.note}
                                    onChange={(e) => setVitalsForm({ ...vitalsForm, note: e.target.value })}
                                    className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full py-3 bg-emerald-600 text-white rounded-xl font-bold text-sm shadow-md"
                            >
                                Save Biometric Entry
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 2: Add Clinical Record / Upload Past Medical Document */}
            {isAddRecordModalOpen && (
                <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-3xl p-6 shadow-2xl border border-gray-100 dark:border-slate-800 space-y-4 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                                {recordCategory === 'documents' ? 'Upload Past Medical Document' : 'Add Medical Record Entry'}
                            </h3>
                            <button onClick={() => setIsAddRecordModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Select Category */}
                        <div>
                            <label className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-1.5">Record Category</label>
                            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
                                {[
                                    { id: 'allergies', label: 'Allergy / Sensitivity' },
                                    { id: 'chronicConditions', label: 'Chronic Condition' },
                                    { id: 'currentMedications', label: 'Prescription Medication' },
                                    { id: 'pastSurgeries', label: 'Past Surgery / Procedure' },
                                    { id: 'documents', label: 'Upload Medical Document' }
                                ].map(cat => (
                                    <button
                                        type="button"
                                        key={cat.id}
                                        onClick={() => setRecordCategory(cat.id)}
                                        className={`p-2.5 rounded-xl border text-left transition-all ${
                                            recordCategory === cat.id
                                                ? 'bg-emerald-600 text-white border-emerald-600'
                                                : 'bg-gray-50 dark:bg-slate-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-slate-700'
                                        }`}
                                    >
                                        {cat.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <form onSubmit={handleAddRecord} className="space-y-3 pt-2">
                            {recordCategory === 'allergies' && (
                                <>
                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Allergen Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Amoxicillin, Peanuts, Latex"
                                            value={recordForm.name}
                                            onChange={(e) => setRecordForm({ ...recordForm, name: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Category</label>
                                            <select
                                                value={recordForm.category}
                                                onChange={(e) => setRecordForm({ ...recordForm, category: e.target.value })}
                                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            >
                                                <option value="Medication">Medication</option>
                                                <option value="Food">Food</option>
                                                <option value="Environmental">Environmental</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Severity</label>
                                            <select
                                                value={recordForm.severity}
                                                onChange={(e) => setRecordForm({ ...recordForm, severity: e.target.value })}
                                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            >
                                                <option value="Mild">Mild</option>
                                                <option value="Moderate">Moderate</option>
                                                <option value="Severe">Severe</option>
                                                <option value="Critical">Critical</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Typical Reaction</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Hives, breathing tightness, rash"
                                            value={recordForm.reaction}
                                            onChange={(e) => setRecordForm({ ...recordForm, reaction: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                        />
                                    </div>
                                </>
                            )}

                            {recordCategory === 'chronicConditions' && (
                                <>
                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Condition Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Type 2 Diabetes, Lumbar Herniation"
                                            value={recordForm.condition}
                                            onChange={(e) => setRecordForm({ ...recordForm, condition: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Diagnosed Year</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 2022"
                                                value={recordForm.diagnosedYear}
                                                onChange={(e) => setRecordForm({ ...recordForm, diagnosedYear: e.target.value })}
                                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Status</label>
                                            <select
                                                value={recordForm.status}
                                                onChange={(e) => setRecordForm({ ...recordForm, status: e.target.value })}
                                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            >
                                                <option value="Active">Active</option>
                                                <option value="Managed">Managed</option>
                                                <option value="In Remission">In Remission</option>
                                                <option value="Resolved">Resolved</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Treatment Notes</label>
                                        <input
                                            type="text"
                                            placeholder="Current therapy or care plan"
                                            value={recordForm.treatmentNotes}
                                            onChange={(e) => setRecordForm({ ...recordForm, treatmentNotes: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                        />
                                    </div>
                                </>
                            )}

                            {recordCategory === 'currentMedications' && (
                                <>
                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Medication Name</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Metformin, Lisinopril"
                                            value={recordForm.name}
                                            onChange={(e) => setRecordForm({ ...recordForm, name: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Daily Dosage</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 500mg, 1 tablet"
                                                value={recordForm.dosage}
                                                onChange={(e) => setRecordForm({ ...recordForm, dosage: e.target.value })}
                                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Frequency</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. Twice daily with meals"
                                                value={recordForm.frequency}
                                                onChange={(e) => setRecordForm({ ...recordForm, frequency: e.target.value })}
                                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            />
                                        </div>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Prescribing Doctor / Department</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Dr. Vance (Cardiology)"
                                            value={recordForm.prescribedBy}
                                            onChange={(e) => setRecordForm({ ...recordForm, prescribedBy: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                        />
                                    </div>
                                </>
                            )}

                            {recordCategory === 'pastSurgeries' && (
                                <>
                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Procedure Title</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Appendectomy, Knee Arthroscopy"
                                            value={recordForm.procedure}
                                            onChange={(e) => setRecordForm({ ...recordForm, procedure: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            required
                                        />
                                    </div>
                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Hospital / Clinic</label>
                                            <input
                                                type="text"
                                                placeholder="Hospital name"
                                                value={recordForm.hospital}
                                                onChange={(e) => setRecordForm({ ...recordForm, hospital: e.target.value })}
                                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Year / Date</label>
                                            <input
                                                type="text"
                                                placeholder="e.g. 2023"
                                                value={recordForm.date}
                                                onChange={(e) => setRecordForm({ ...recordForm, date: e.target.value })}
                                                className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            />
                                        </div>
                                    </div>
                                </>
                            )}

                            {recordCategory === 'documents' && (
                                <>
                                    {/* File Upload Picker */}
                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1.5">
                                            Upload Past Medical File (PDF, JPG, JPEG, DOCX) <span className="text-red-500">*</span>
                                        </label>
                                        <label className="flex flex-col items-center justify-center w-full p-5 border-2 border-dashed border-emerald-300 dark:border-indigo-700 rounded-2xl bg-emerald-50/40 dark:bg-slate-800/60 hover:bg-emerald-50 dark:hover:bg-slate-800 cursor-pointer transition-colors">
                                            <Upload size={26} className="text-emerald-600 dark:text-teal-400 mb-2" />
                                            {selectedFile ? (
                                                <div className="text-center">
                                                    <span className="text-sm font-bold text-emerald-700 dark:text-teal-300 block">
                                                        {selectedFile.name}
                                                    </span>
                                                    <span className="text-[11px] text-gray-500">
                                                        {(selectedFile.size / 1024).toFixed(1)} KB • Ready to upload
                                                    </span>
                                                </div>
                                            ) : (
                                                <div className="text-center">
                                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-200 block">
                                                        Click to Choose Medical File
                                                    </span>
                                                    <span className="text-[11px] text-gray-400">
                                                        Supported formats: .PDF, .JPG, .JPEG, .DOCX (Max 10MB)
                                                    </span>
                                                </div>
                                            )}
                                            <input
                                                type="file"
                                                accept=".pdf,.jpg,.jpeg,.docx"
                                                onChange={handleFileSelect}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Document Title</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. Post-Op X-Ray Scan, Lipid Panel"
                                            value={recordForm.title}
                                            onChange={(e) => setRecordForm({ ...recordForm, title: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                            required
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Document Category</label>
                                        <select
                                            value={recordForm.category}
                                            onChange={(e) => setRecordForm({ ...recordForm, category: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                        >
                                            <option value="Lab Report">Lab Report</option>
                                            <option value="Radiology / Scan">Radiology / Scan</option>
                                            <option value="Prescription">Prescription</option>
                                            <option value="Discharge Summary">Discharge Summary</option>
                                            <option value="Clinical Note">Clinical Note</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-300 block mb-1">Clinical Summary / Notes</label>
                                        <textarea
                                            rows="2"
                                            placeholder="Key conclusions or symptoms related to this report..."
                                            value={recordForm.notes}
                                            onChange={(e) => setRecordForm({ ...recordForm, notes: e.target.value })}
                                            className="w-full p-2.5 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm"
                                        />
                                    </div>

                                    {/* Doctor Access Selector */}
                                    <div className="p-3.5 rounded-2xl bg-gray-50 dark:bg-slate-800/70 border border-gray-200 dark:border-slate-700 space-y-2">
                                        <label className="text-xs font-bold text-gray-700 dark:text-gray-200 flex items-center gap-1.5">
                                            <Users size={14} className="text-emerald-500" />
                                            Allow Specific Appointed Doctors to Access This Document
                                        </label>

                                        <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={shareWithAll}
                                                onChange={(e) => setShareWithAll(e.target.checked)}
                                                className="rounded text-emerald-600"
                                            />
                                            <span>Share with all my connected appointment doctors</span>
                                        </label>

                                        {!shareWithAll && (
                                            myDoctors.length === 0 ? (
                                                <p className="text-[11px] text-gray-400">
                                                    You can also select this document directly when choosing a doctor for an appointment.
                                                </p>
                                            ) : (
                                                <div className="space-y-1.5 max-h-28 overflow-y-auto pt-1">
                                                    {myDoctors.map(doc => (
                                                        <label key={doc.doctorId} className="flex items-center gap-2 text-xs p-2 rounded-xl bg-white dark:bg-slate-900 border border-gray-100 dark:border-slate-700 cursor-pointer">
                                                            <input
                                                                type="checkbox"
                                                                checked={uploadDoctors.includes(doc.doctorId)}
                                                                onChange={() => toggleDoctorSelection(doc.doctorId)}
                                                                className="rounded text-emerald-600"
                                                            />
                                                            <span className="font-semibold text-gray-800 dark:text-gray-200">
                                                                Dr. {doc.firstName} {doc.lastName}
                                                            </span>
                                                            <span className="text-[11px] text-emerald-600 dark:text-teal-400 ml-auto">
                                                                {doc.domain}
                                                            </span>
                                                        </label>
                                                    ))}
                                                </div>
                                            )
                                        )}
                                    </div>
                                </>
                            )}

                            <button
                                type="submit"
                                disabled={uploadingDoc}
                                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm shadow-md mt-4 disabled:opacity-50"
                            >
                                {uploadingDoc
                                    ? 'Uploading Document...'
                                    : recordCategory === 'documents'
                                        ? 'Upload & Save Medical File'
                                        : 'Add to Medical Profile'}
                            </button>
                        </form>
                    </div>
                </div>
            )}

            {/* MODAL 3: Manage Document Access */}
            {shareModalDoc && (
                <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-3xl p-6 shadow-2xl border border-gray-100 dark:border-slate-800 space-y-4">
                        <div className="flex justify-between items-center">
                            <h3 className="font-bold text-base text-gray-900 dark:text-white flex items-center gap-2">
                                <Share2 className="text-emerald-500" size={18} /> Manage Doctor Access
                            </h3>
                            <button onClick={() => setShareModalDoc(null)} className="text-gray-400 hover:text-gray-600">
                                <X size={18} />
                            </button>
                        </div>

                        <p className="text-xs text-gray-500">
                            Choose which doctors appointed to your care can view <strong className="text-gray-800 dark:text-gray-200">{shareModalDoc.title}</strong>.
                        </p>

                        <label className="flex items-center gap-2 text-xs p-3 rounded-xl bg-gray-50 dark:bg-slate-800 font-semibold cursor-pointer">
                            <input
                                type="checkbox"
                                checked={shareModalAll}
                                onChange={(e) => setShareModalAll(e.target.checked)}
                                className="rounded text-emerald-600"
                            />
                            <span>Allow all connected doctors to view</span>
                        </label>

                        {!shareModalAll && (
                            <div className="space-y-2 max-h-48 overflow-y-auto">
                                {myDoctors.length === 0 ? (
                                    <p className="text-xs text-gray-400 text-center py-4">
                                        No active doctor appointments yet. You can select documents when connecting with a doctor.
                                    </p>
                                ) : (
                                    myDoctors.map(doc => (
                                        <label key={doc.doctorId} className="flex items-center gap-2.5 p-2.5 rounded-xl bg-gray-50 dark:bg-slate-800/70 border border-gray-100 dark:border-slate-700 text-xs cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={shareSelectedDocs.includes(doc.doctorId)}
                                                onChange={() => setShareSelectedDocs(prev =>
                                                    prev.includes(doc.doctorId)
                                                        ? prev.filter(id => id !== doc.doctorId)
                                                        : [...prev, doc.doctorId]
                                                )}
                                                className="rounded text-emerald-600"
                                            />
                                            <div>
                                                <span className="font-bold text-gray-900 dark:text-white block">Dr. {doc.firstName} {doc.lastName}</span>
                                                <span className="text-[11px] text-emerald-600 dark:text-teal-400">{doc.domain}</span>
                                            </div>
                                        </label>
                                    ))
                                )}
                            </div>
                        )}

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                onClick={() => setShareModalDoc(null)}
                                className="px-4 py-2 text-xs font-semibold text-gray-500"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSaveDocShare}
                                className="px-5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold"
                            >
                                Save Access Settings
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL 4: Print / Export Summary */}
            {isPrintModalOpen && (
                <div className="fixed inset-0 z-[140] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
                    <div className="bg-white text-slate-900 w-full max-w-3xl rounded-3xl p-8 shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto print:p-0 print:shadow-none">
                        <div className="flex justify-between items-start border-b border-gray-200 pb-4">
                            <div>
                                <div className="flex items-center gap-2 text-emerald-600 font-extrabold text-xl">
                                    <Activity size={24} /> MediTrack Clinical Health Passport
                                </div>
                                <p className="text-xs text-gray-500">Official Patient Clinical Summary Document</p>
                            </div>
                            <div className="flex items-center gap-2 print:hidden">
                                <button
                                    onClick={() => window.print()}
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5"
                                >
                                    <Printer size={14} /> Print Document
                                </button>
                                <button onClick={() => setIsPrintModalOpen(false)} className="text-gray-400 hover:text-gray-600 p-2">
                                    <X size={20} />
                                </button>
                            </div>
                        </div>

                        {/* Patient Demographics */}
                        <div className="grid grid-cols-3 gap-4 bg-gray-50 p-4 rounded-2xl text-xs">
                            <div>
                                <span className="font-bold text-gray-500 block">Patient Name:</span>
                                <span className="text-sm font-extrabold text-gray-900">{userData?.firstName} {userData?.lastName}</span>
                            </div>
                            <div>
                                <span className="font-bold text-gray-500 block">MediTrack Patient ID:</span>
                                <span className="text-sm font-mono font-bold text-gray-900">{userData?.patientId || 'MT-P-482019'}</span>
                            </div>
                            <div>
                                <span className="font-bold text-gray-500 block">Blood Group:</span>
                                <span className="text-sm font-bold text-rose-600">{medicalHistory?.bloodGroup || 'O+'}</span>
                            </div>
                            <div>
                                <span className="font-bold text-gray-500 block">Emergency Contact:</span>
                                <span className="text-xs text-gray-800">{medicalHistory?.emergencyContact?.name} ({medicalHistory?.emergencyContact?.phone})</span>
                            </div>
                            <div>
                                <span className="font-bold text-gray-500 block">Date Generated:</span>
                                <span className="text-xs text-gray-800">{new Date().toLocaleDateString()}</span>
                            </div>
                        </div>

                        {/* Critical Allergies Box */}
                        <div className="border border-rose-200 bg-rose-50/50 p-4 rounded-2xl">
                            <h4 className="font-bold text-rose-800 text-xs uppercase tracking-wider mb-2 flex items-center gap-1.5">
                                <ShieldAlert size={14} /> Critical Allergies & Sensitivities
                            </h4>
                            <div className="flex flex-wrap gap-2">
                                {medicalHistory?.allergies?.map((a, i) => (
                                    <span key={i} className="px-2.5 py-1 bg-white rounded-lg border border-rose-200 text-rose-700 text-xs font-bold">
                                        {a.name} ({a.severity}) - {a.reaction}
                                    </span>
                                ))}
                            </div>
                        </div>

                        {/* Medications */}
                        <div>
                            <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider mb-2">Active Prescriptions & Dosage</h4>
                            <ul className="divide-y divide-gray-100 text-xs">
                                {medicalHistory?.currentMedications?.map((m, i) => (
                                    <li key={i} className="py-2 flex justify-between">
                                        <span className="font-bold">{m.name} ({m.dosage})</span>
                                        <span className="text-gray-600">{m.frequency} — {m.prescribedBy}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        {/* Surgeries & Conditions */}
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider mb-2">Chronic Conditions</h4>
                                <ul className="text-xs space-y-1">
                                    {medicalHistory?.chronicConditions?.map((c, i) => (
                                        <li key={i} className="text-gray-700">• <strong>{c.condition}</strong> ({c.status})</li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h4 className="font-bold text-gray-800 text-xs uppercase tracking-wider mb-2">Surgical History</h4>
                                <ul className="text-xs space-y-1">
                                    {medicalHistory?.pastSurgeries?.map((s, i) => (
                                        <li key={i} className="text-gray-700">• <strong>{s.procedure}</strong> ({s.date}, {s.hospital})</li>
                                    ))}
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default History;
