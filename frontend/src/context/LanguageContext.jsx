import { createContext, useContext, useEffect, useMemo, useState } from 'react';

export const languages = [
    { code: 'en', nativeName: 'English' },
    { code: 'hi', nativeName: 'हिन्दी' },
    { code: 'te', nativeName: 'తెలుగు' },
    { code: 'ta', nativeName: 'தமிழ்' },
    { code: 'kn', nativeName: 'ಕನ್ನಡ' },
    { code: 'mr', nativeName: 'मराठी' },
];

// Shared UI strings. Keep keys in English so components can use the same key
// across all supported languages. The English catalog is also the fallback.
const en = {
    language: 'Language', home: 'Home', aboutUs: 'About Us', departments: 'Departments', features: 'Features', howItWorks: 'How It Works', contact: 'Contact', login: 'Log In', getStarted: 'Get Started', theme: 'Theme', patientPortal: 'Patient Portal', physicianPortal: 'Physician Portal', myRecovery: 'My Recovery', appointments: 'Appointments', medicalHistory: 'Medical History', findSpecialists: 'Find Specialists', quickConnect: 'Quick Connect', settings: 'Settings', logout: 'Log Out', patientRequests: 'Patient Requests', activePatients: 'Active Patients', pastCases: 'Past Cases', welcomeBack: 'Welcome Back', backHome: 'Back to Home', welcome: 'Welcome to MediTrack', signInIntro: 'Sign in to access your multi-department health portal.', patient: 'Patient', doctor: 'Doctor', doctorId: 'Doctor ID', domain: 'Domain', selectDomain: 'Select Domain', email: 'Email Address', password: 'Password', enterEmail: 'Enter your email', enterPassword: 'Enter password', signIn: 'Sign In', signingIn: 'Signing in...', noAccount: "Don't have an account?", register: 'Register', loginFailed: 'Login failed',
    createAccount: 'Create your account', joinCare: 'Join MediTrack and start your connected care journey.', firstName: 'First Name', lastName: 'Last Name', confirmPassword: 'Confirm Password', showPassword: 'Show password', hidePassword: 'Hide password', registerAccount: 'Register Account', alreadyAccount: 'Already have an account?', signInHere: 'Sign in here', passwordsMismatch: 'Passwords do not match', registrationFailed: 'Registration Failed', useDifferentCredentials: 'Please use different credentials.',
    profile: 'My Profile', dailyPlans: 'Daily Plans', recoveryDetails: 'Recovery Details', openPatientMenu: 'Open patient menu', closeProfileMenu: 'Close profile menu',
};

const translations = {
    en,
    hi: {
        language: 'भाषा', home: 'होम', aboutUs: 'हमारे बारे में', departments: 'विभाग', features: 'सुविधाएँ', howItWorks: 'यह कैसे काम करता है', contact: 'संपर्क', login: 'लॉग इन', getStarted: 'शुरू करें', theme: 'थीम', patientPortal: 'रोगी पोर्टल', physicianPortal: 'डॉक्टर पोर्टल', myRecovery: 'मेरी रिकवरी', appointments: 'अपॉइंटमेंट', medicalHistory: 'चिकित्सा इतिहास', findSpecialists: 'विशेषज्ञ खोजें', quickConnect: 'त्वरित संपर्क', settings: 'सेटिंग्स', logout: 'लॉग आउट', patientRequests: 'रोगी अनुरोध', activePatients: 'सक्रिय रोगी', pastCases: 'पिछले मामले', welcomeBack: 'वापस स्वागत है', backHome: 'होम पर वापस जाएँ', welcome: 'MediTrack में आपका स्वागत है', signInIntro: 'अपने स्वास्थ्य पोर्टल तक पहुँचने के लिए साइन इन करें।', patient: 'रोगी', doctor: 'डॉक्टर', doctorId: 'डॉक्टर आईडी', domain: 'विशेषता', selectDomain: 'विशेषता चुनें', email: 'ईमेल पता', password: 'पासवर्ड', enterEmail: 'अपना ईमेल दर्ज करें', enterPassword: 'पासवर्ड दर्ज करें', signIn: 'साइन इन करें', signingIn: 'साइन इन हो रहा है...', noAccount: 'खाता नहीं है?', register: 'पंजीकरण करें', loginFailed: 'लॉगिन विफल हुआ',
        createAccount: 'अपना खाता बनाएँ', joinCare: 'MediTrack से जुड़ें और अपनी देखभाल शुरू करें।', firstName: 'पहला नाम', lastName: 'उपनाम', confirmPassword: 'पासवर्ड की पुष्टि करें', showPassword: 'पासवर्ड दिखाएँ', hidePassword: 'पासवर्ड छिपाएँ', registerAccount: 'खाता पंजीकृत करें', alreadyAccount: 'पहले से खाता है?', signInHere: 'यहाँ साइन इन करें', passwordsMismatch: 'पासवर्ड मेल नहीं खाते', registrationFailed: 'पंजीकरण विफल', useDifferentCredentials: 'कृपया दूसरी जानकारी का उपयोग करें।', profile: 'मेरी प्रोफ़ाइल', dailyPlans: 'दैनिक योजनाएँ', recoveryDetails: 'स्वास्थ्य लाभ का विवरण', openPatientMenu: 'रोगी मेनू खोलें', closeProfileMenu: 'प्रोफ़ाइल मेनू बंद करें',
    },
    te: {
        language: 'భాష', home: 'హోమ్', aboutUs: 'మా గురించి', departments: 'విభాగాలు', features: 'సదుపాయాలు', howItWorks: 'ఇది ఎలా పనిచేస్తుంది', contact: 'సంప్రదించండి', login: 'లాగిన్', getStarted: 'ప్రారంభించండి', theme: 'థీమ్', patientPortal: 'రోగి పోర్టల్', physicianPortal: 'వైద్య పోర్టల్', myRecovery: 'నా కోలుకోవడం', appointments: 'అపాయింట్‌మెంట్లు', medicalHistory: 'వైద్య చరిత్ర', findSpecialists: 'నిపుణులను కనుగొనండి', quickConnect: 'త్వరిత కనెక్షన్', settings: 'సెట్టింగ్‌లు', logout: 'లాగ్ అవుట్', patientRequests: 'రోగి అభ్యర్థనలు', activePatients: 'క్రియాశీల రోగులు', pastCases: 'గత కేసులు', welcomeBack: 'తిరిగి స్వాగతం', backHome: 'హోమ్‌కు తిరిగి వెళ్లండి', welcome: 'MediTrack కు స్వాగతం', signInIntro: 'మీ ఆరోగ్య పోర్టల్‌ను ఉపయోగించడానికి సైన్ ఇన్ చేయండి.', patient: 'రోగి', doctor: 'వైద్యుడు', doctorId: 'వైద్యుని ID', domain: 'విభాగం', selectDomain: 'విభాగాన్ని ఎంచుకోండి', email: 'ఇమెయిల్ చిరునామా', password: 'పాస్‌వర్డ్', enterEmail: 'మీ ఇమెయిల్ నమోదు చేయండి', enterPassword: 'పాస్‌వర్డ్ నమోదు చేయండి', signIn: 'సైన్ ఇన్', signingIn: 'సైన్ ఇన్ అవుతోంది...', noAccount: 'ఖాతా లేదా?', register: 'నమోదు చేసుకోండి', loginFailed: 'లాగిన్ విఫలమైంది',
        createAccount: 'మీ ఖాతాను సృష్టించండి', joinCare: 'MediTrackలో చేరి మీ సంరక్షణ ప్రయాణాన్ని ప్రారంభించండి.', firstName: 'పేరు', lastName: 'ఇంటి పేరు', confirmPassword: 'పాస్‌వర్డ్‌ను నిర్ధారించండి', showPassword: 'పాస్‌వర్డ్ చూపించు', hidePassword: 'పాస్‌వర్డ్ దాచు', registerAccount: 'ఖాతాను నమోదు చేయండి', alreadyAccount: 'ఇప్పటికే ఖాతా ఉందా?', signInHere: 'ఇక్కడ సైన్ ఇన్ చేయండి', passwordsMismatch: 'పాస్‌వర్డ్‌లు సరిపోలలేదు', registrationFailed: 'నమోదు విఫలమైంది', useDifferentCredentials: 'దయచేసి వేరే వివరాలను ఉపయోగించండి.', profile: 'నా ప్రొఫైల్', dailyPlans: 'రోజువారీ ప్రణాళికలు', recoveryDetails: 'కోలుకునే వివరాలు', openPatientMenu: 'రోగి మెనూను తెరవండి', closeProfileMenu: 'ప్రొఫైల్ మెనూను మూసివేయండి',
    },
    ta: {
        language: 'மொழி', home: 'முகப்பு', aboutUs: 'எங்களைப் பற்றி', departments: 'துறைகள்', features: 'அம்சங்கள்', howItWorks: 'இது எவ்வாறு செயல்படுகிறது', contact: 'தொடர்பு', login: 'உள்நுழைக', getStarted: 'தொடங்குங்கள்', theme: 'தீம்', patientPortal: 'நோயாளர் தளம்', physicianPortal: 'மருத்துவர் தளம்', myRecovery: 'எனது மீட்பு', appointments: 'சந்திப்புகள்', medicalHistory: 'மருத்துவ வரலாறு', findSpecialists: 'நிபுணர்களைக் கண்டறிக', quickConnect: 'விரைவு இணைப்பு', settings: 'அமைப்புகள்', logout: 'வெளியேறு', patientRequests: 'நோயாளர் கோரிக்கைகள்', activePatients: 'செயலில் உள்ள நோயாளிகள்', pastCases: 'கடந்த வழக்குகள்', welcomeBack: 'மீண்டும் வரவேற்கிறோம்', backHome: 'முகப்புக்குத் திரும்பு', welcome: 'MediTrackக்கு வரவேற்கிறோம்', signInIntro: 'உங்கள் சுகாதாரத் தளத்தை அணுக உள்நுழையவும்.', patient: 'நோயாளர்', doctor: 'மருத்துவர்', doctorId: 'மருத்துவர் ID', domain: 'துறை', selectDomain: 'துறையைத் தேர்ந்தெடுக்கவும்', email: 'மின்னஞ்சல் முகவரி', password: 'கடவுச்சொல்', enterEmail: 'மின்னஞ்சலை உள்ளிடவும்', enterPassword: 'கடவுச்சொல்லை உள்ளிடவும்', signIn: 'உள்நுழைக', signingIn: 'உள்நுழைகிறது...', noAccount: 'கணக்கு இல்லையா?', register: 'பதிவு செய்க', loginFailed: 'உள்நுழைவு தோல்வியடைந்தது',
        createAccount: 'உங்கள் கணக்கை உருவாக்கவும்', joinCare: 'MediTrackஇல் இணைந்து உங்கள் பராமரிப்புப் பயணத்தைத் தொடங்குங்கள்.', firstName: 'முதல் பெயர்', lastName: 'கடைசி பெயர்', confirmPassword: 'கடவுச்சொல்லை உறுதிப்படுத்தவும்', showPassword: 'கடவுச்சொல்லைக் காட்டு', hidePassword: 'கடவுச்சொல்லை மறை', registerAccount: 'கணக்கைப் பதிவு செய்க', alreadyAccount: 'ஏற்கனவே கணக்கு உள்ளதா?', signInHere: 'இங்கே உள்நுழைக', passwordsMismatch: 'கடவுச்சொற்கள் பொருந்தவில்லை', registrationFailed: 'பதிவு தோல்வியடைந்தது', useDifferentCredentials: 'வேறு விவரங்களைப் பயன்படுத்தவும்.', profile: 'எனது சுயவிவரம்', dailyPlans: 'தினசரி திட்டங்கள்', recoveryDetails: 'மீட்பு விவரங்கள்', openPatientMenu: 'நோயாளர் பட்டியலைத் திற', closeProfileMenu: 'சுயவிவரப் பட்டியலை மூடு',
    },
    kn: {
        language: 'ಭಾಷೆ', home: 'ಮುಖಪುಟ', aboutUs: 'ನಮ್ಮ ಬಗ್ಗೆ', departments: 'ವಿಭಾಗಗಳು', features: 'ವೈಶಿಷ್ಟ್ಯಗಳು', howItWorks: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ', contact: 'ಸಂಪರ್ಕಿಸಿ', login: 'ಲಾಗಿನ್', getStarted: 'ಪ್ರಾರಂಭಿಸಿ', theme: 'ಥೀಮ್', patientPortal: 'ರೋಗಿ ಪೋರ್ಟಲ್', physicianPortal: 'ವೈದ್ಯರ ಪೋರ್ಟಲ್', myRecovery: 'ನನ್ನ ಚೇತರಿಕೆ', appointments: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು', medicalHistory: 'ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ', findSpecialists: 'ತಜ್ಞರನ್ನು ಹುಡುಕಿ', quickConnect: 'ತ್ವರಿತ ಸಂಪರ್ಕ', settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು', logout: 'ಲಾಗ್ ಔಟ್', patientRequests: 'ರೋಗಿಗಳ ವಿನಂತಿಗಳು', activePatients: 'ಸಕ್ರಿಯ ರೋಗಿಗಳು', pastCases: 'ಹಿಂದಿನ ಪ್ರಕರಣಗಳು', welcomeBack: 'ಮತ್ತೆ ಸ್ವಾಗತ', backHome: 'ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ', welcome: 'MediTrackಗೆ ಸ್ವಾಗತ', signInIntro: 'ನಿಮ್ಮ ಆರೋಗ್ಯ ಪೋರ್ಟಲ್ ಪ್ರವೇಶಿಸಲು ಲಾಗಿನ್ ಮಾಡಿ.', patient: 'ರೋಗಿ', doctor: 'ವೈದ್ಯರು', doctorId: 'ವೈದ್ಯರ ID', domain: 'ವಿಭಾಗ', selectDomain: 'ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ', email: 'ಇಮೇಲ್ ವಿಳಾಸ', password: 'ಪಾಸ್‌ವರ್ಡ್', enterEmail: 'ನಿಮ್ಮ ಇಮೇಲ್ ನಮೂದಿಸಿ', enterPassword: 'ಪಾಸ್‌ವರ್ಡ್ ನಮೂದಿಸಿ', signIn: 'ಲಾಗಿನ್ ಮಾಡಿ', signingIn: 'ಲಾಗಿನ್ ಆಗುತ್ತಿದೆ...', noAccount: 'ಖಾತೆ ಇಲ್ಲವೇ?', register: 'ನೋಂದಣಿ ಮಾಡಿ', loginFailed: 'ಲಾಗಿನ್ ವಿಫಲವಾಗಿದೆ',
        createAccount: 'ನಿಮ್ಮ ಖಾತೆಯನ್ನು ರಚಿಸಿ', joinCare: 'MediTrackಗೆ ಸೇರಿ ನಿಮ್ಮ ಆರೈಕೆಯ ಪ್ರಯಾಣವನ್ನು ಆರಂಭಿಸಿ.', firstName: 'ಮೊದಲ ಹೆಸರು', lastName: 'ಕೊನೆಯ ಹೆಸರು', confirmPassword: 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ', showPassword: 'ಪಾಸ್‌ವರ್ಡ್ ತೋರಿಸಿ', hidePassword: 'ಪಾಸ್‌ವರ್ಡ್ ಮರೆಮಾಡಿ', registerAccount: 'ಖಾತೆ ನೋಂದಾಯಿಸಿ', alreadyAccount: 'ಈಗಾಗಲೇ ಖಾತೆ ಇದೆಯೇ?', signInHere: 'ಇಲ್ಲಿ ಲಾಗಿನ್ ಮಾಡಿ', passwordsMismatch: 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ', registrationFailed: 'ನೋಂದಣಿ ವಿಫಲವಾಗಿದೆ', useDifferentCredentials: 'ಬೇರೆ ವಿವರಗಳನ್ನು ಬಳಸಿ.', profile: 'ನನ್ನ ಪ್ರೊಫೈಲ್', dailyPlans: 'ದೈನಂದಿನ ಯೋಜನೆಗಳು', recoveryDetails: 'ಚೇತರಿಕೆಯ ವಿವರಗಳು', openPatientMenu: 'ರೋಗಿ ಮೆನು ತೆರೆಯಿರಿ', closeProfileMenu: 'ಪ್ರೊಫೈಲ್ ಮೆನು ಮುಚ್ಚಿ',
    },
    mr: {
        language: 'भाषा', home: 'मुख्यपृष्ठ', aboutUs: 'आमच्याबद्दल', departments: 'विभाग', features: 'वैशिष्ट्ये', howItWorks: 'हे कसे कार्य करते', contact: 'संपर्क', login: 'लॉग इन', getStarted: 'सुरू करा', theme: 'थीम', patientPortal: 'रुग्ण पोर्टल', physicianPortal: 'डॉक्टर पोर्टल', myRecovery: 'माझी रिकव्हरी', appointments: 'भेटी', medicalHistory: 'वैद्यकीय इतिहास', findSpecialists: 'तज्ञ शोधा', quickConnect: 'त्वरित संपर्क', settings: 'सेटिंग्ज', logout: 'लॉग आउट', patientRequests: 'रुग्ण विनंत्या', activePatients: 'सक्रिय रुग्ण', pastCases: 'मागील प्रकरणे', welcomeBack: 'पुन्हा स्वागत आहे', backHome: 'मुख्यपृष्ठावर परत जा', welcome: 'MediTrackमध्ये आपले स्वागत आहे', signInIntro: 'आपल्या आरोग्य पोर्टलमध्ये प्रवेश करण्यासाठी लॉग इन करा.', patient: 'रुग्ण', doctor: 'डॉक्टर', doctorId: 'डॉक्टर आयडी', domain: 'विभाग', selectDomain: 'विभाग निवडा', email: 'ईमेल पत्ता', password: 'पासवर्ड', enterEmail: 'आपला ईमेल टाका', enterPassword: 'पासवर्ड टाका', signIn: 'लॉग इन करा', signingIn: 'लॉग इन होत आहे...', noAccount: 'खाते नाही?', register: 'नोंदणी करा', loginFailed: 'लॉग इन अयशस्वी',
        createAccount: 'आपले खाते तयार करा', joinCare: 'MediTrackमध्ये सामील व्हा आणि आपल्या आरोग्यसेवेचा प्रवास सुरू करा.', firstName: 'पहिले नाव', lastName: 'आडनाव', confirmPassword: 'पासवर्डची पुष्टी करा', showPassword: 'पासवर्ड दाखवा', hidePassword: 'पासवर्ड लपवा', registerAccount: 'खात्याची नोंदणी करा', alreadyAccount: 'आधीपासून खाते आहे?', signInHere: 'येथे लॉग इन करा', passwordsMismatch: 'पासवर्ड जुळत नाहीत', registrationFailed: 'नोंदणी अयशस्वी', useDifferentCredentials: 'कृपया वेगळी माहिती वापरा.', profile: 'माझे प्रोफाइल', dailyPlans: 'दैनिक योजना', recoveryDetails: 'बरे होण्याचा तपशील', openPatientMenu: 'रुग्ण मेनू उघडा', closeProfileMenu: 'प्रोफाइल मेनू बंद करा',
    },
};

const LanguageContext = createContext(null);
export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ children }) {
    const [language, setLanguage] = useState(() => {
        try {
            const saved = localStorage.getItem('language');
            return translations[saved] ? saved : 'en';
        } catch { return 'en'; }
    });

    const changeLanguage = (code) => {
        if (!translations[code]) return;
        setLanguage(code);
        try { localStorage.setItem('language', code); } catch { /* Storage can be disabled. */ }
    };

    useEffect(() => { document.documentElement.lang = language; }, [language]);
    const value = useMemo(() => ({ language, changeLanguage, t: (key) => translations[language][key] ?? en[key] ?? key }), [language]);
    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
