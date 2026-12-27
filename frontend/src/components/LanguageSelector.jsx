import { Languages } from 'lucide-react';
import { languages, useLanguage } from '../context/LanguageContext';

export default function LanguageSelector({ compact = false }) {
    const { language, changeLanguage, t } = useLanguage();
    return (
        <label className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
            <Languages size={18} aria-hidden="true" />
            {!compact && <span>{t('language')}</span>}
            <select aria-label={t('language')} value={language} onChange={(event) => changeLanguage(event.target.value)} className="max-w-32 cursor-pointer rounded-xl border border-gray-200 bg-white px-2.5 py-2 text-sm font-semibold text-slate-700 outline-none transition focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {languages.map((item) => <option key={item.code} value={item.code}>{item.nativeName}</option>)}
            </select>
        </label>
    );
}
