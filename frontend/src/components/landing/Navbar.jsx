
import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Link as ScrollLink } from 'react-scroll';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X, Activity, Sun, Moon, ArrowRight, Stethoscope } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import LanguageSelector from '../LanguageSelector';

const Navbar = () => {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { isDark, toggleTheme } = useTheme();
    const { t } = useLanguage();
    const location = useLocation();
    const isHomePage = location.pathname === '/';

    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const navLinks = [
        { name: t('home'), to: 'home', type: 'scroll' },
        { name: t('aboutUs'), to: 'about-us', type: 'scroll' },
        { name: t('departments'), to: 'departments', type: 'scroll' },
        { name: t('features'), to: 'about', type: 'scroll' },
        { name: t('howItWorks'), to: 'how-it-works', type: 'scroll' },
        { name: t('contact'), to: '/contact', type: 'router' },
    ];

    return (
        <nav
            className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
                isScrolled || !isHomePage
                    ? 'bg-white/85 dark:bg-slate-900/85 backdrop-blur-md shadow-sm border-b border-gray-100 dark:border-slate-800 py-3'
                    : 'bg-transparent py-5'
            }`}
        >
            <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
                {/* Logo */}
                <Link to="/" className="flex items-center gap-2.5 group">
                    <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 via-emerald-700 to-teal-500 text-white flex items-center justify-center shadow-md shadow-emerald-500/25 group-hover:scale-105 transition-transform">
                        <Activity size={22} className="stroke-[2.5]" />
                    </div>
                    <span className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                        Medi<span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-teal-500 dark:from-emerald-400 dark:to-teal-400">Track</span>
                    </span>
                </Link>

                {/* Desktop Nav */}
                <div className="hidden md:flex items-center gap-8">
                    <LanguageSelector compact />
                    {navLinks.map((link) => {
                        if (link.type === 'scroll') {
                            if (isHomePage) {
                                return (
                                    <ScrollLink
                                        key={link.name}
                                        to={link.to}
                                        smooth={true}
                                        duration={500}
                                        offset={-80}
                                        className="cursor-pointer font-bold text-sm text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-teal-400 transition-colors relative group"
                                    >
                                        {link.name}
                                        <span className="absolute inset-x-0 -bottom-1 h-0.5 bg-gradient-to-r from-emerald-600 to-teal-400 transform scale-x-0 group-hover:scale-x-100 transition-transform origin-left rounded-full" />
                                    </ScrollLink>
                                );
                            } else {
                                return (
                                    <Link
                                        key={link.name}
                                        to="/"
                                        className="font-bold text-sm text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-teal-400 transition-colors"
                                    >
                                        {link.name}
                                    </Link>
                                );
                            }
                        } else {
                            return (
                                <Link
                                    key={link.name}
                                    to={link.to}
                                    className="font-bold text-sm text-slate-600 dark:text-slate-300 hover:text-emerald-600 dark:hover:text-teal-400 transition-colors"
                                >
                                    {link.name}
                                </Link>
                            );
                        }
                    })}

                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
                        title="Toggle Theme"
                    >
                        {isDark ? <Sun size={19} /> : <Moon size={19} />}
                    </button>

                    <div className="flex items-center gap-3">
                        <Link
                            to="/login"
                            className="px-4 py-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-emerald-600 dark:hover:text-teal-400 transition-colors"
                        >
                            {t('login')}
                        </Link>
                        <Link
                            to="/register"
                            className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-600 via-emerald-700 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-500/25 transition-all transform hover:-translate-y-0.5"
                        >
                            {t('getStarted')}
                        </Link>
                    </div>
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden p-2 text-slate-600 dark:text-slate-300 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Menu */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="md:hidden bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 shadow-xl overflow-hidden"
                    >
                        <div className="px-6 py-5 flex flex-col gap-3">
                            <LanguageSelector />
                            {navLinks.map((link) => (
                                <Link
                                    key={link.name}
                                    to={link.type === 'router' ? link.to : '/'}
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="font-bold text-sm text-slate-700 dark:text-slate-200 py-2 hover:text-emerald-600"
                                >
                                    {link.name}
                                </Link>
                            ))}

                            <div className="flex items-center justify-between py-2 text-slate-600 dark:text-slate-300 border-t border-gray-100 dark:border-slate-800 mt-2 pt-3">
                                <span className="font-bold text-sm">{t('theme')}</span>
                                <button
                                    onClick={toggleTheme}
                                    className="p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
                                >
                                    {isDark ? <Sun size={20} /> : <Moon size={20} />}
                                </button>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-2">
                                <Link
                                    to="/login"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="text-center py-2.5 rounded-xl border border-gray-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 font-bold text-sm"
                                >
                                    {t('login')}
                                </Link>
                                <Link
                                    to="/register"
                                    onClick={() => setMobileMenuOpen(false)}
                                    className="text-center py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm shadow-md"
                                >
                                    {t('getStarted')}
                                </Link>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
};

export default Navbar;
