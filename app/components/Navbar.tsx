import { Link } from "react-router"; 
import { useState } from "react";
// Import icons for the new ExtensionModal and the new button
import { XMarkIcon, ComputerDesktopIcon, DocumentArrowDownIcon, RocketLaunchIcon } from "@heroicons/react/24/outline"; 

import SignOutButton from "./SignOutButton";

// --- EXTENSION INFO MODAL ---
const ExtensionModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    if (!isOpen) return null;

    return (
        // Modal Background Overlay
        <div 
            className="fixed top-0 left-0 w-full h-dvh z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" 
            onClick={onClose}
        >
            
            {/* Modal Content - now with responsive sizing: max-w-md on mobile, max-w-2xl on desktop */}
            <div 
                className="bg-white rounded-xl shadow-2xl w-full max-w-md md:max-w-2xl max-h-[95dvh] overflow-y-auto transform transition-all duration-300 ease-in-out p-6 md:p-8 relative"
                onClick={(e) => e.stopPropagation()} 
            >
                {/* Close Button (X icon) */}
                <button
                    onClick={onClose}
                    // 💡 FIX: Added better styling for close button visibility
                    className="absolute top-4 right-4 p-2 text-gray-700 hover:text-red-600 hover:bg-gray-50 transition rounded-full"
                    aria-label="Close modal"
                >
                    <XMarkIcon className="h-5 w-5" /> 
                </button>

                {/* Modal Header */}
                <div className="text-center mb-6">
                    {/* 💡 FIX: Corrected non-standard Tailwind classes (w-18, h-18, border-3) */}
                    <div className="mx-auto w-16 h-16 border-2 border-amber-600 rounded-full flex items-center justify-center mb-3 p-2 shadow-inner">
                        <img 
                            src="/icons/icon.png" 
                            alt="RESUMIND Extension Icon" 
                            className="w-full h-full object-contain rounded-full" 
                        />
                    </div>
                    <h2 className="text-xl md:text-3xl font-bold text-gray-900 mt-2">
                        RESUMIND EXTENSION
                    </h2>
                    <p className="text-gray-500 text-sm mt-1">
                        Enhance your application tracking right from your browser!
                    </p>
                </div>

                {/* Modal Body */}
                <div className="space-y-6">
                    {/* Little Info */}
                    <div className="flex items-start p-4 bg-indigo-50 rounded-lg">
                        <ComputerDesktopIcon className="h-6 w-6 text-indigo-600 flex-shrink-0 mt-1" />
                        <div className="ml-4">
                            <h3 className="font-semibold text-lg text-gray-900">What is it?</h3>
                            <p className="text-sm text-gray-700">
                                Quickly log job applications and associate them with your resumes without leaving the job board.
                            </p>
                        </div>
                    </div>

                    {/* How to Use */}
                    <div>
                        <h3 className="font-bold text-lg text-gray-800 mb-3 border-b pb-2">How to Install</h3>
                        <ol className="list-decimal list-inside space-y-2 text-gray-700 ml-2 text-sm">
                            <li><span className="font-medium">Download</span> the zip file from the link below.</li>
                            <li><span className="font-medium">Unzip</span> the file to a folder.</li>
                            <li>Open your browser's <span className="font-medium">Extensions page</span>.</li>
                            <li>Enable <span className="font-medium">Developer mode</span>.</li>
                            <li>Click <span className="font-medium">"Load unpacked"</span> and select the folder.</li>
                            <li>Pin the RESUMIND icon and start tracking!</li>
                        </ol>
                    </div>
                </div>

                {/* Download Link */}
                <div className="mt-8 text-center">
                    <a
                        href="YOUR_DRIVE_LINK_TO_ZIP" 
                        target="_blank"
                        rel="noopener noreferrer"
                        className="primary-button inline-flex items-center justify-center text-base font-semibold px-4 py-2 transition"
                    >
                        <DocumentArrowDownIcon className="h-5 w-5 mr-2" />
                        Download Extension (.zip)
                    </a>
                </div>
                
                
            </div>
        </div>
    );
};
// --- END EXTENSION INFO MODAL ---


const Navbar = () => {
    const [isModalOpen, setIsModalOpen] = useState(false); 

    return (
        // The outer <nav> provides a safe-area padding and responsive top margin.
        <nav className="relative z-50 max-w-7xl mx-auto mt-4 md:mt-6 px-4 sm:px-6">
            
            {/* The visual "pill" navbar */}
            <div className="flex items-center justify-between w-full rounded-2xl md:rounded-full bg-white/80 backdrop-blur-md shadow-lg px-4 sm:px-6 lg:py-5 py-3 transition-transform duration-300 ease-in-out hover:-translate-y-1">

                {/* 1. Logo (Left Side) */}
                <div className="flex-shrink-0">
                    <Link to="/" className="text-xl sm:text-2xl font-bold text-gradient">
                        RESUMIND
                    </Link>
                </div>

                {/* 2. Action Buttons (Right Side) */}
                <div className="flex items-center gap-2 sm:gap-3">
                    <Link
                        to="/upload"
                        className="primary-button px-3 sm:px-4 py-3 text-xs sm:text-sm font-medium "
                    >
                        {/* Text adapts to screen size for a clean mobile look */}
                        Upload<span className="hidden sm:inline ">&nbsp;Resume</span>
                    </Link>
                    {/* Extension Button (Compact & Responsive) */}
                    <button
                        onClick={() => setIsModalOpen(true)}
                        // 💡 REFINEMENT: Ensured consistent button size (p-2 on mobile, sm:p-3/4 for text on desktop)
                        className="secondary-button p-2 text-xs sm:text-sm font-medium rounded-full flex items-center justify-center transition"
                        title="Get Companion Extension"
                    >
                        {/* Show only icon on small screens */}
                        <RocketLaunchIcon className="h-5 w-5 block sm:hidden" />
                        {/* Show text and emoji on larger screens (now on one line) */}
                        <span className="hidden sm:inline-block px-2 py-1">Extension</span>
                    </button>

                    
                    <SignOutButton />
                </div>
                
            </div>
            
            {/* Modal Render */}
            <ExtensionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />

        </nav>
    );
};

export default Navbar;
