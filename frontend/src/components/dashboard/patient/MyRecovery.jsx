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
    ShieldCheck,
    Droplet,
    Thermometer,
    Scale,
    Pill,
    CalendarDays,
    AlertTriangle
} from 'lucide-react';
import ConnectDoctorModal from './ConnectDoctorModal';
import { PROBLEM_DEPARTMENT_MAP } from '../../../data/departments';

const MyRecovery = () => {
    const navigate = useNavigate();
    const [programs, setPrograms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
    const [userData, setUserData] = useState(null);
    const [medicalHistory, setMedicalHistory] = useState(null);
    const [appointments, setAppointments] = useState([]);
    const [painCheckin, setPainCheckin] = useState({ painLevel: 0, area: 'General', chestPain: false, severeBreathing: false, fainting: false });
    const [checkinSaved, setCheckinSaved] = useState(false);
    const [checkinError, setCheckinError] = useState('');
    const [suggestedDoctors, setSuggestedDoctors] = useState([]);
    const [suggestedDoctorsLoading, setSuggestedDoctorsLoading] = useState(false);

    useEffect(() => {
        const fetchPrograms = async () => {
            try {
                const token = localStorage.getItem('token');
                const userStr = localStorage.getItem('user');
                if (userStr) setUserData(JSON.parse(userStr));

                const headers = { 'x-auth-token': token };
                const [programRes, historyRes, appointmentRes] = await Promise.allSettled([
                    axios.get('http://localhost:5001/api/doctors/active-doctors', { headers }),
                    axios.get('http://localhost:5001/api/patient/medical-history', { headers }),
                    axios.get('http://localhost:5001/api/appointments', { headers })
                ]);
                if (programRes.status === 'fulfilled') setPrograms(programRes.value.data || []);
                if (historyRes.status === 'fulfilled') setMedicalHistory(historyRes.value.data);
                if (appointmentRes.status === 'fulfilled') setAppointments(appointmentRes.value.data || []);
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
    const latestVitals = medicalHistory?.vitalsHistory?.[0];
    const activeMedications = (medicalHistory?.currentMedications || []).filter(med => med.active !== false);
    const areaText = painCheckin.area.trim().toLowerCase();
    const matchedAreaKey = Object.keys(PROBLEM_DEPARTMENT_MAP).find(key => areaText.includes(key));
    const suggestedDomain = matchedAreaKey ? PROBLEM_DEPARTMENT_MAP[matchedAreaKey] : 'Pain Management & Palliative Care';

    useEffect(() => {
        if (!checkinSaved) {
            setSuggestedDoctors([]);
            return;
        }
        let cancelled = false;
        setSuggestedDoctorsLoading(true);
        axios.get('http://localhost:5001/api/doctors/search', {
            params: { domain: suggestedDomain },
            headers: { 'x-auth-token': localStorage.getItem('token') }
        }).then(({ data }) => {
            if (!cancelled) setSuggestedDoctors(Array.isArray(data) ? data.slice(0, 3) : []);
        }).catch(() => {
            if (!cancelled) setSuggestedDoctors([]);
        }).finally(() => {
            if (!cancelled) setSuggestedDoctorsLoading(false);
        });
        return () => { cancelled = true; };
    }, [checkinSaved, suggestedDomain]);
    const nowDate = new Date().toLocaleDateString('en-CA');
    const upcomingAppointments = appointments.filter(item => item.status === 'upcoming' && item.date >= nowDate).sort((a, b) => `${a.date} ${a.timeSlot}`.localeCompare(`${b.date} ${b.timeSlot}`));
    const submitCheckin = async event => {
        event.preventDefault();
        setCheckinError('');
        try {
            await axios.post('http://localhost:5001/api/patient/daily-plan/pain', {
                painLevel: painCheckin.painLevel,
                area: painCheckin.area,
                note: [painCheckin.chestPain && 'chest pain', painCheckin.severeBreathing && 'severe breathing difficulty', painCheckin.fainting && 'fainting or near-fainting'].filter(Boolean).join(', ')
            }, { headers: { 'x-auth-token': localStorage.getItem('token') } });
            setCheckinSaved(true);
        } catch (err) {
            setCheckinError(err.response?.data?.msg || 'Could not save this check-in. Please try again.');
        }
    };
    const redFlag = painCheckin.chestPain || painCheckin.severeBreathing || painCheckin.fainting || Number(latestVitals?.spO2) <= 92;
    const orangeFlag = Number(painCheckin.painLevel) >= 7 || (Number(latestVitals?.spO2) >= 93 && Number(latestVitals?.spO2) <= 94);
    const zone = !checkinSaved
        ? { label: 'Check-in needed', color: 'slate', detail: 'Complete a symptom check-in to see your indicator.' }
        : redFlag
            ? { label: 'Red zone · urgent', color: 'rose', detail: 'A serious symptom or low oxygen reading was reported. Seek urgent medical help now.' }
            : orangeFlag
                ? { label: 'Orange zone · contact your care team', color: 'amber', detail: 'Your check-in needs prompt review by your doctor or care team.' }
                : { label: 'Green zone · no urgent flags reported', color: 'emerald', detail: 'This check-in did not report the selected urgent flags. It is not a medical clearance.' };

    const vitalTone = (kind) => {
        const tones = {
            normal: 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30',
            caution: 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30',
            high: 'border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/30',
            neutral: 'border-slate-100 bg-slate-50 dark:border-slate-800 dark:bg-slate-800'
        };
        return tones[kind] || tones.neutral;
    };
    const vitalCards = [
        { label: 'Blood group', value: medicalHistory?.bloodGroup && !['Unknown', 'Not Specified'].includes(medicalHistory.bloodGroup) ? medicalHistory.bloodGroup : null, unit: '', status: 'Recorded', tone: 'neutral' },
        { label: 'Blood pressure', value: latestVitals?.bloodPressureSys != null && latestVitals?.bloodPressureDia != null ? `${latestVitals.bloodPressureSys}/${latestVitals.bloodPressureDia}` : null, unit: 'mmHg', ...(() => {
            const sys = Number(latestVitals?.bloodPressureSys), dia = Number(latestVitals?.bloodPressureDia);
            if (latestVitals?.bloodPressureSys == null || latestVitals?.bloodPressureDia == null) return { status: 'No status', tone: 'neutral' };
            if (sys > 180 || dia > 120 || sys < 90 || dia < 60) return { status: 'Needs prompt review', tone: 'high' };
            if (sys >= 140 || dia >= 90) return { status: 'High', tone: 'high' };
            if (sys >= 130 || dia >= 80) return { status: 'Above typical range', tone: 'caution' };
            if (sys >= 120) return { status: 'Elevated', tone: 'caution' };
            return { status: 'Typical adult range', tone: 'normal' };
        })() },
        { label: 'Heart rate', value: latestVitals?.heartRate, unit: 'bpm', ...(() => {
            const value = Number(latestVitals?.heartRate);
            if (latestVitals?.heartRate == null) return { status: 'No status', tone: 'neutral' };
            if (value > 100) return { status: 'High at rest', tone: 'high' };
            if (value < 60) return { status: 'Low at rest', tone: 'caution' };
            return { status: 'Typical adult resting range', tone: 'normal' };
        })() },
        { label: 'Oxygen level', value: latestVitals?.spO2, unit: '%', ...(() => {
            const value = Number(latestVitals?.spO2);
            if (latestVitals?.spO2 == null) return { status: 'No status', tone: 'neutral' };
            if (value <= 92) return { status: 'Low', tone: 'high' };
            if (value < 95) return { status: 'Below typical range', tone: 'caution' };
            return { status: 'Typical range', tone: 'normal' };
        })() },
        { label: 'Body temperature', value: latestVitals?.temperature, unit: '°F', ...(() => {
            const value = Number(latestVitals?.temperature);
            if (latestVitals?.temperature == null) return { status: 'No status', tone: 'neutral' };
            if (value >= 100.4) return { status: 'High', tone: 'high' };
            if (value < 95) return { status: 'Low', tone: 'caution' };
            return { status: 'Typical range', tone: 'normal' };
        })() },
        { label: 'Current weight', value: latestVitals?.weight, unit: 'kg', status: 'Interpret with height and history', tone: 'neutral' }
    ];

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

            <section className="grid gap-5 lg:grid-cols-[1.1fr_0.9fr]">
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div><h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><HeartPulse size={19} className="text-rose-500"/>Latest health readings</h2><p className="mt-1 text-xs text-slate-500">Most recent recorded values. Missing readings are not estimated.</p></div>
                        <button onClick={() => navigate('/dashboard/patient/history')} className="text-xs font-bold text-emerald-700 dark:text-emerald-400">View medical history →</button>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{vitalCards.map(({ label, value, unit, status, tone }) => <div key={label} className={`rounded-2xl border p-4 ${vitalTone(value == null ? 'neutral' : tone)}`}><p className="text-xs font-semibold text-slate-600 dark:text-slate-300">{label}</p><p className="mt-1 text-xl font-extrabold text-slate-900 dark:text-white">{value != null && value !== '' ? `${value}${unit ? ` ${unit}` : ''}` : 'Not recorded'}</p><p className={`mt-2 text-[11px] font-bold ${tone === 'high' ? 'text-rose-700 dark:text-rose-300' : tone === 'caution' ? 'text-amber-700 dark:text-amber-300' : tone === 'normal' ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500'}`}>{value == null ? 'No status' : status}</p></div>)}</div>
                    <p className="mt-3 text-[11px] text-slate-500">Color guidance uses typical adult ranges and is informational. Age, activity, health conditions, medicines, and your clinician’s guidance can change what is normal for you.</p>
                    <p className="mt-3 text-[11px] text-slate-400">{latestVitals?.date ? `Last vitals check: ${new Date(latestVitals.date).toLocaleString()}` : 'Record readings in Medical History to see them here.'}</p>
                </div>
                <div className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <div className="mb-4 flex items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><Pill size={19} className="text-emerald-600"/>Current conditions & prescriptions</h2><p className="mt-1 text-xs text-slate-500">Your active care programs and doctors are listed below.</p></div><button onClick={() => navigate('/dashboard/patient/history')} className="text-xs font-bold text-emerald-700 dark:text-emerald-400">Manage</button></div>
                    <div className="mb-4"><p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">Current conditions</p>{medicalHistory?.chronicConditions?.filter(item => !['Resolved', 'In Remission'].includes(item.status)).length ? medicalHistory.chronicConditions.filter(item => !['Resolved', 'In Remission'].includes(item.status)).map((item, index) => <p key={item._id || index} className="mb-1 rounded-xl bg-slate-50 px-3 py-2 text-sm font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">{item.condition} <span className="text-xs font-medium text-slate-500">· {item.status || 'Active'}</span></p>) : <p className="text-sm text-slate-500">No current conditions recorded.</p>}</div>
                    <div><p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-400">Active prescriptions</p>{activeMedications.length ? <div className="max-h-36 space-y-2 overflow-y-auto">{activeMedications.map((med, index) => <div key={med._id || index} className="rounded-xl bg-emerald-50/70 px-3 py-2 dark:bg-emerald-950/30"><p className="text-sm font-bold text-slate-900 dark:text-white">{med.name} {med.dosage && <span className="font-semibold text-slate-600 dark:text-slate-300">· {med.dosage}</span>}</p><p className="text-xs text-slate-500">{[med.frequency, med.instructions, med.prescribedBy ? `Prescribed by ${med.prescribedBy}` : ''].filter(Boolean).join(' · ') || 'Prescription details not added'}</p></div>)}</div> : <p className="text-sm text-slate-500">No active prescriptions recorded.</p>}</div>
                </div>
            </section>

            <section className="grid gap-5 lg:grid-cols-[1fr_1fr]">
                <div className={`rounded-3xl border p-6 shadow-sm ${zone.color === 'rose' ? 'border-rose-200 bg-rose-50 dark:border-rose-900 dark:bg-rose-950/30' : zone.color === 'amber' ? 'border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/30' : zone.color === 'emerald' ? 'border-emerald-200 bg-emerald-50 dark:border-emerald-900 dark:bg-emerald-950/30' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                    <h2 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white"><ShieldCheck size={18}/>Patient status indicator</h2><p className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white">{zone.label}</p><p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{zone.detail}</p><p className="mt-3 text-[11px] text-slate-500">Informational self-check only; it does not diagnose or confirm that you are out of danger. Follow your clinician's personal instructions.</p>
                    {redFlag && checkinSaved && <p role="alert" className="mt-3 rounded-xl bg-rose-100 p-3 text-sm font-bold text-rose-900 dark:bg-rose-900/50 dark:text-rose-100">If symptoms are severe or sudden, contact your local emergency service immediately.</p>}
                    {checkinSaved && <div className="mt-4 border-t border-slate-200/70 pt-4 dark:border-slate-700"><p className="text-xs font-bold uppercase tracking-wide text-slate-500">Suggested doctors for <span className="text-indigo-700 dark:text-indigo-300">{painCheckin.area}</span> · <span className="text-indigo-700 dark:text-indigo-300">{suggestedDomain}</span></p>{suggestedDoctorsLoading ? <p className="mt-2 text-sm text-slate-500">Finding specialists…</p> : suggestedDoctors.length ? <div className="mt-2 space-y-2">{suggestedDoctors.map(doctor => <div key={doctor._id} className="flex items-center justify-between gap-3 rounded-xl bg-white/70 p-3 dark:bg-slate-900/60"><div><p className="text-sm font-bold text-slate-900 dark:text-white">Dr. {doctor.firstName} {doctor.lastName}</p><p className="text-xs text-slate-500">{doctor.domain}</p></div><button type="button" onClick={() => setIsConnectModalOpen(true)} className="shrink-0 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white">Connect</button></div>)}</div> : <div className="mt-3 rounded-xl border border-indigo-200 bg-indigo-50 p-3 dark:border-indigo-900 dark:bg-indigo-950/40"><p className="text-sm text-slate-700 dark:text-slate-200">No doctors are listed for this domain yet.</p><button type="button" onClick={() => setIsConnectModalOpen(true)} className="mt-2 inline-flex items-center rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white shadow-sm transition-colors hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-2 dark:focus:ring-offset-indigo-950">Browse specialists</button></div>}</div>}
                </div>
                <form onSubmit={submitCheckin} className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                    <h2 className="flex items-center gap-2 font-bold text-slate-900 dark:text-white"><AlertTriangle size={18} className="text-amber-600"/>Quick symptom check-in</h2><p className="mb-4 mt-1 text-xs text-slate-500">Tell us how you feel now. This is not an emergency assessment.</p>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300">Pain level · {painCheckin.painLevel}/10<input type="range" min="0" max="10" value={painCheckin.painLevel} onChange={event => { setCheckinSaved(false); setPainCheckin(current => ({ ...current, painLevel: Number(event.target.value) })); }} className="mt-2 block w-full accent-emerald-600"/></label>
                    <label className="mt-3 block text-xs font-semibold text-slate-600 dark:text-slate-300">Pain area<select value={painCheckin.area} onChange={event => { setCheckinSaved(false); setPainCheckin(current => ({ ...current, area: event.target.value })); }} className="mt-1 block w-full rounded-xl border border-slate-200 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white">{['General', 'Chest', 'Head', 'Back', 'Neck', 'Shoulder', 'Arm', 'Wrist / hand', 'Abdomen', 'Hip', 'Knee', 'Leg'].map(area => <option key={area}>{area}</option>)}</select></label>
                    <div className="mt-3 grid gap-2 sm:grid-cols-3">{[['chestPain', 'Chest pain'], ['severeBreathing', 'Severe breathing difficulty'], ['fainting', 'Fainting / near-fainting']].map(([key, label]) => <label key={key} className="flex items-center gap-2 rounded-xl bg-slate-50 p-2 text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200"><input type="checkbox" checked={painCheckin[key]} onChange={event => { setCheckinSaved(false); setPainCheckin(current => ({ ...current, [key]: event.target.checked })); }} className="accent-emerald-600"/>{label}</label>)}</div>
                    {checkinError && <p role="alert" className="mt-3 text-xs font-semibold text-rose-600">{checkinError}</p>}<button className="mt-4 w-full rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-emerald-700">Save check-in</button>
                </form>
            </section>

            <section className="rounded-3xl border border-slate-100 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3"><div><h2 className="flex items-center gap-2 text-lg font-bold text-slate-900 dark:text-white"><CalendarDays size={19} className="text-emerald-600"/>Appointments</h2><p className="mt-1 text-xs text-slate-500">Your next booked visit and appointment history.</p></div><button onClick={() => navigate('/dashboard/patient/appointments')} className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white">View appointments</button></div>
                {upcomingAppointments.length ? upcomingAppointments.slice(0, 2).map(item => <div key={item._id} className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl bg-emerald-50 p-4 dark:bg-emerald-950/30"><span className="text-sm font-bold text-slate-900 dark:text-white">{item.date} · {item.timeSlot}</span><span className="text-sm text-slate-700 dark:text-slate-300">{item.doctorName}</span><span className="text-xs text-slate-500">{item.department} · {item.visitType}</span></div>) : <p className="mb-4 text-sm text-slate-500">No upcoming appointments booked.</p>}
                <button onClick={() => navigate('/dashboard/patient/appointments')} className="text-sm font-bold text-emerald-700 dark:text-emerald-400">Book appointment <ArrowRight className="ml-1 inline" size={15}/></button>
            </section>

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
