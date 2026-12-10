import { Link } from 'react-router-dom';
import { Link as ScrollLink } from 'react-scroll';
import { Activity, Instagram, Twitter, Linkedin, Mail } from 'lucide-react';
import { useState } from 'react';
import LegalModal from './LegalModal';

const Footer = () => {
    const [privacyOpen, setPrivacyOpen] = useState(false);
    const [termsOpen, setTermsOpen] = useState(false);

    const privacyContent = (
        <div className="space-y-4">
            <h4 className="font-bold">1. Data Collection</h4>
            <p>We collect personal information including health vitals, recovery progress data, and contact details to provide our rehabilitation services.</p>
            <h4 className="font-bold">2. Data Usage</h4>
            <p>Your data is used solely for tracking your recovery and sharing insights with your assigned medical professionals.</p>
            <h4 className="font-bold">3. Security</h4>
            <p>We use industry-standard encryption to protect your medical data (HIPAA compliant).</p>
            <p>By accepting this policy, you agree to our data handling practices.</p>
            <p className="text-sm text-gray-400 mt-8">Last Updated: December 2025</p>
        </div>
    );

    const termsContent = (
        <div className="space-y-4">
            <h4 className="font-bold">1. Acceptance of Terms</h4>
            <p>By accessing MediTrack, you agree to be bound by these Terms of Service.</p>
            <h4 className="font-bold">2. Medical Disclaimer</h4>
            <p>MediTrack is a clinical tracking and communication tool, not a substitute for emergent medical care. Always consult your attending physician.</p>
            <h4 className="font-bold">3. User Responsibilities</h4>
            <p>You are responsible for maintaining the confidentiality of your account credentials.</p>
            <p className="text-sm text-gray-400 mt-8">Last Updated: 2026</p>
        </div>
    );

    return (
        <footer className="bg-gray-900 pt-16 pb-8">
            <div className="max-w-7xl mx-auto px-6 lg:px-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">

                    {/* Brand */}
                    <div className="lg:col-span-2">
                        <Link to="/" className="flex items-center gap-2.5 mb-6 group w-fit">
                            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md">
                                <Activity size={22} className="stroke-[2.5]" />
                            </div>
                            <span className="text-2xl font-extrabold tracking-tight text-white">
                                Medi<span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-teal-400">Track</span>
                            </span>
                        </Link>
                        <p className="text-gray-400 leading-relaxed mb-6 max-w-md text-sm">
                            Connected healthcare platform bridging patients and doctors across 14+ clinical departments.
                            Log vital signs, manage clinical history, and track rehabilitation adherence in real time.
                        </p>
                        <div className="flex gap-4">
                            {[Twitter, Instagram, Linkedin, Mail].map((Icon, i) => (
                                <a key={i} href="#" className="p-2.5 rounded-xl bg-gray-800 text-gray-400 hover:bg-emerald-600 hover:text-white transition-all">
                                    <Icon size={18} />
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Links 1 - Platform */}
                    <div>
                        <h4 className="text-base font-bold text-white mb-6">Platform</h4>
                        <ul className="space-y-3.5 text-sm">
                            <li>
                                <ScrollLink to="about-us" smooth={true} duration={500} offset={-80} className="text-gray-400 hover:text-teal-400 transition-colors cursor-pointer">
                                    About Us
                                </ScrollLink>
                            </li>
                            <li>
                                <ScrollLink to="departments" smooth={true} duration={500} offset={-80} className="text-gray-400 hover:text-teal-400 transition-colors cursor-pointer">
                                    Medical Departments
                                </ScrollLink>
                            </li>
                            <li>
                                <ScrollLink to="about" smooth={true} duration={500} offset={-80} className="text-gray-400 hover:text-teal-400 transition-colors cursor-pointer">
                                    Features &amp; Passport
                                </ScrollLink>
                            </li>
                            <li>
                                <ScrollLink to="how-it-works" smooth={true} duration={500} offset={-80} className="text-gray-400 hover:text-teal-400 transition-colors cursor-pointer">
                                    How It Works
                                </ScrollLink>
                            </li>
                            <li>
                                <ScrollLink to="testimonials" smooth={true} duration={500} offset={-80} className="text-gray-400 hover:text-teal-400 transition-colors cursor-pointer">
                                    Patient Stories
                                </ScrollLink>
                            </li>
                            <li>
                                <Link to="/contact" className="text-gray-400 hover:text-teal-400 transition-colors">
                                    Contact Support
                                </Link>
                            </li>
                        </ul>
                    </div>

                    {/* Support / Legal */}
                    <div>
                        <h4 className="text-base font-bold text-white mb-6">Patient Portals</h4>
                        <ul className="space-y-3.5 text-sm">
                            <li>
                                <Link to="/login" className="text-gray-400 hover:text-teal-400 transition-colors">
                                    Patient Sign In
                                </Link>
                            </li>
                            <li>
                                <Link to="/login" className="text-gray-400 hover:text-teal-400 transition-colors">
                                    Doctor Portal Login
                                </Link>
                            </li>
                            <li>
                                <button onClick={() => setPrivacyOpen(true)} className="text-gray-400 hover:text-teal-400 transition-colors text-left">
                                    Privacy & HIPAA Standards
                                </button>
                            </li>
                            <li>
                                <button onClick={() => setTermsOpen(true)} className="text-gray-400 hover:text-teal-400 transition-colors text-left">
                                    Terms of Service
                                </button>
                            </li>
                        </ul>
                    </div>

                </div>

                <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-500 text-xs">© 2026 MediTrack Health Technologies. All rights reserved.</p>
                    <p className="text-gray-500 text-xs">Unified Healthcare, Multi-Department Care & Clinical Recovery Platform</p>
                </div>
            </div>

            {/* Modals */}
            <LegalModal
                isOpen={privacyOpen}
                onClose={() => setPrivacyOpen(false)}
                title="Privacy Policy"
                content={privacyContent}
            />
            <LegalModal
                isOpen={termsOpen}
                onClose={() => setTermsOpen(false)}
                title="Terms of Service"
                content={termsContent}
            />
        </footer>
    );
};

export default Footer;
