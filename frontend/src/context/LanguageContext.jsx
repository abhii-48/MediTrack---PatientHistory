import { createContext, useContext, useMemo, useState } from 'react';

export const languages = [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
    { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
];

const messages = {
    en: { language: 'Language', home: 'Home', aboutUs: 'About Us', departments: 'Departments', features: 'Features', howItWorks: 'How It Works', contact: 'Contact', login: 'Log In', getStarted: 'Get Started', theme: 'Theme', patientPortal: 'Patient Portal', physicianPortal: 'Physician Portal', myRecovery: 'My Recovery', appointments: 'Appointments', medicalHistory: 'Medical History', findSpecialists: 'Find Specialists', quickConnect: 'Quick Connect', settings: 'Settings', logout: 'Log Out', patientRequests: 'Patient Requests', activePatients: 'Active Patients', pastCases: 'Past Cases', welcomeBack: 'Welcome Back' },
    hi: { language: 'भाषा', home: 'होम', aboutUs: 'हमारे बारे में', departments: 'विभाग', features: 'सुविधाएँ', howItWorks: 'यह कैसे काम करता है', contact: 'संपर्क', login: 'लॉग इन', getStarted: 'शुरू करें', theme: 'थीम', patientPortal: 'रोगी पोर्टल', physicianPortal: 'डॉक्टर पोर्टल', myRecovery: 'मेरी रिकवरी', appointments: 'अपॉइंटमेंट', medicalHistory: 'मेडिकल इतिहास', findSpecialists: 'विशेषज्ञ खोजें', quickConnect: 'त्वरित संपर्क', settings: 'सेटिंग्स', logout: 'लॉग आउट', patientRequests: 'रोगी अनुरोध', activePatients: 'सक्रिय रोगी', pastCases: 'पिछले मामले', welcomeBack: 'वापस स्वागत है' },
    te: { language: 'భాష', home: 'హోమ్', aboutUs: 'మా గురించి', departments: 'విభాగాలు', features: 'ఫీచర్లు', howItWorks: 'ఇది ఎలా పనిచేస్తుంది', contact: 'సంప్రదించండి', login: 'లాగిన్', getStarted: 'ప్రారంభించండి', theme: 'థీమ్', patientPortal: 'రోగి పోర్టల్', physicianPortal: 'వైద్య పోర్టల్', myRecovery: 'నా కోలుకోవడం', appointments: 'అపాయింట్‌మెంట్లు', medicalHistory: 'వైద్య చరిత్ర', findSpecialists: 'నిపుణులను కనుగొనండి', quickConnect: 'త్వరిత కనెక్షన్', settings: 'సెట్టింగ్‌లు', logout: 'లాగ్ అవుట్', patientRequests: 'రోగి అభ్యర్థనలు', activePatients: 'క్రియాశీల రోగులు', pastCases: 'గత కేసులు', welcomeBack: 'తిరిగి స్వాగతం' },
    ta: { language: 'மொழி', home: 'முகப்பு', aboutUs: 'எங்களைப் பற்றி', departments: 'துறைகள்', features: 'அம்சங்கள்', howItWorks: 'இது எவ்வாறு செயல்படுகிறது', contact: 'தொடர்பு', login: 'உள்நுழைக', getStarted: 'தொடங்குங்கள்', theme: 'தீம்', patientPortal: 'நோயாளர் தளம்', physicianPortal: 'மருத்துவர் தளம்', myRecovery: 'எனது மீட்பு', appointments: 'சந்திப்புகள்', medicalHistory: 'மருத்துவ வரலாறு', findSpecialists: 'நிபுணர்களைக் கண்டறிக', quickConnect: 'விரைவு இணைப்பு', settings: 'அமைப்புகள்', logout: 'வெளியேறு', patientRequests: 'நோயாளர் கோரிக்கைகள்', activePatients: 'செயலில் உள்ள நோயாளிகள்', pastCases: 'கடந்த வழக்குகள்', welcomeBack: 'மீண்டும் வரவேற்கிறோம்' },
    kn: { language: 'ಭಾಷೆ', home: 'ಮುಖಪುಟ', aboutUs: 'ನಮ್ಮ ಬಗ್ಗೆ', departments: 'ವಿಭಾಗಗಳು', features: 'ವೈಶಿಷ್ಟ್ಯಗಳು', howItWorks: 'ಇದು ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ', contact: 'ಸಂಪರ್ಕಿಸಿ', login: 'ಲಾಗಿನ್', getStarted: 'ಪ್ರಾರಂಭಿಸಿ', theme: 'ಥೀಮ್', patientPortal: 'ರೋಗಿ ಪೋರ್ಟಲ್', physicianPortal: 'ವೈದ್ಯರ ಪೋರ್ಟಲ್', myRecovery: 'ನನ್ನ ಚೇತರಿಕೆ', appointments: 'ಅಪಾಯಿಂಟ್‌ಮೆಂಟ್‌ಗಳು', medicalHistory: 'ವೈದ್ಯಕೀಯ ಇತಿಹಾಸ', findSpecialists: 'ತಜ್ಞರನ್ನು ಹುಡುಕಿ', quickConnect: 'ತ್ವರಿತ ಸಂಪರ್ಕ', settings: 'ಸೆಟ್ಟಿಂಗ್‌ಗಳು', logout: 'ಲಾಗ್ ಔಟ್', patientRequests: 'ರೋಗಿಗಳ ವಿನಂತಿಗಳು', activePatients: 'ಸಕ್ರಿಯ ರೋಗಿಗಳು', pastCases: 'ಹಿಂದಿನ ಪ್ರಕರಣಗಳು', welcomeBack: 'ಮತ್ತೆ ಸ್ವಾಗತ' },
    mr: { language: 'भाषा', home: 'मुख्यपृष्ठ', aboutUs: 'आमच्याबद्दल', departments: 'विभाग', features: 'वैशिष्ट्ये', howItWorks: 'हे कसे कार्य करते', contact: 'संपर्क', login: 'लॉग इन', getStarted: 'सुरू करा', theme: 'थीम', patientPortal: 'रुग्ण पोर्टल', physicianPortal: 'डॉक्टर पोर्टल', myRecovery: 'माझी रिकव्हरी', appointments: 'भेटी', medicalHistory: 'वैद्यकीय इतिहास', findSpecialists: 'तज्ञ शोधा', quickConnect: 'त्वरित संपर्क', settings: 'सेटिंग्ज', logout: 'लॉग आउट', patientRequests: 'रुग्ण विनंत्या', activePatients: 'सक्रिय रुग्ण', pastCases: 'मागील प्रकरणे', welcomeBack: 'पुन्हा स्वागत आहे' },
};

const LanguageContext = createContext(null);
export const useLanguage = () => useContext(LanguageContext);

export function LanguageProvider({ children }) {
    const [language, setLanguage] = useState(() => {
        const saved = localStorage.getItem('language');
        return messages[saved] ? saved : 'en';
    });
    const changeLanguage = (code) => {
        if (!messages[code]) return;
        setLanguage(code);
        localStorage.setItem('language', code);
        document.documentElement.lang = code;
    };
    const value = useMemo(() => ({ language, changeLanguage, t: (key) => messages[language][key] || messages.en[key] || key }), [language]);
    return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}
