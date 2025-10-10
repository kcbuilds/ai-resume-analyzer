// home.tsx

import Navbar from "../components/Navbar";
import ResumeCard from "../components/ResumeCard";
import { usePuterStore } from "../lib/puter";
import { Link, useNavigate } from "react-router";
import { useEffect, useState } from "react";
import { XMarkIcon, ComputerDesktopIcon, DocumentArrowDownIcon } from "@heroicons/react/24/outline";

// Assuming these types are defined elsewhere, e.g., in a types.ts file
interface Resume {
    id: string;
    resumePath: string; // Add this
    imagePath: string;  // Add this
    companyName: string; // Add this
    jobTitle: string; // Add this
    jobDescription: string; // Add this
    feedback: string; // Add this
}

interface KVItem {
    key: string;
    value: string;
}

// The limit for initial resume display
const DISPLAY_LIMIT = 6;

// --- NEW COMPONENT: Extension Info Modal (Responsive Dual Size) ---
const ExtensionModal = ({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) => {
    if (!isOpen) return null;

    return (
        // Modal Background Overlay
        <div 
            className="fixed top-0 left-0 w-full h-dvh z-[100] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4" 
            onClick={onClose}
        >
            
            {/* Modal Content - prevent clicks inside from closing */}
            <div 
                // 💡 CHANGE: max-w-md for mobile/small screens, max-w-2xl for medium screens (laptops) and above.
                className="bg-white rounded-xl shadow-2xl w-full max-w-md md:max-w-2xl max-h-[95dvh] overflow-y-auto transform transition-all duration-300 ease-in-out p-6 md:p-8 relative"
                onClick={(e) => e.stopPropagation()} 
            >
                {/* Close Button */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 p-2 text-gray-700 hover:text-red-600 transition rounded-full"
                    aria-label="Close modal"
                >
                    <XMarkIcon className="h-5 w-5" /> 
                </button>

                {/* Modal Header (Using an image from the public folder) */}
                <div className="text-center mb-6">
                    <div className="mx-auto w-18 h-18 border-2 border-amber-500 rounded-full flex items-center justify-center mb-3 p-2 shadow-inner">
                        <img 
                            src="/icons/icon.png" 
                            alt="RESUMIND Extension Icon" 
                            className="w-full h-full object-contain rounded-full" 
                        />
                    </div>
                    {/* Adjusted text size to ensure readability on smaller max-w-md screens */}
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
                        href="YOUR_DRIVE_LINK_TO_ZIP" // Replace with actual Google Drive link
                        target="_blank"
                        rel="noopener noreferrer"
                        // Adjusted button size for better fit on small screens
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
// --- END NEW COMPONENT ---


export default function Home() {
    const { auth, kv } = usePuterStore();
    const navigate = useNavigate();
    const [resumes, setResumes] = useState<Resume[]>([]);
    const [loadingResumes, setLoadingResumes] = useState(false);
    const [showAll, setShowAll] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false); // Modal state

    useEffect(() => {
        if (!auth.isAuthenticated) navigate('/auth?next=/');
    }, [auth.isAuthenticated, navigate]);

    // ... (loadResumes, handleDeleteResume, handleDeleteAll functions remain the same) ...
    const loadResumes = async () => {
        setLoadingResumes(true);
        try {
            const resumeItems = (await kv.list('resume:*', true)) as KVItem[];
            const parsedResumes = resumeItems?.map((resume) => (
                JSON.parse(resume.value) as Resume
            ));
            setResumes(parsedResumes || []);
        } catch (error) {
            console.error("Failed to load resumes:", error);
        } finally {
            setLoadingResumes(false);
        }
    };

    const handleDeleteResume = async (resumeId: string) => {
        const key = `resume:${resumeId}`;
        try {
            await kv.delete(key);
            setResumes(prevResumes => prevResumes.filter(r => r.id !== resumeId));
            console.log(`Resume ${resumeId} deleted successfully.`);
        } catch (error) {
            console.error("Failed to delete resume:", error);
        }
    };

    const handleDeleteAll = async () => {
        if (window.confirm("WARNING: Are you sure you want to delete ALL resumes and associated data? This action cannot be undone.")) {
            try {
                await kv.flush();
                setResumes([]);
                setShowAll(false);
                console.log("All application data has been wiped.");
            } catch (error) {
                console.error("Failed to wipe all data:", error);
                alert("Failed to delete all data. Check console for details.");
            }
        }
    };

    useEffect(() => {
        loadResumes();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const resumesToDisplay = showAll ? resumes : resumes.slice(0, DISPLAY_LIMIT);
    const remainingCount = resumes.length - DISPLAY_LIMIT;


    return (
        <main className="relative w-full min-h-screen bg-no-repeat bg-center bg-cover"
            style={{ backgroundImage: "url('/images/bg-main.svg')" }}>
            <Navbar />

            <section className="main-section">
                <div className="w-full max-w-10xl px-4 flex flex-col mx-auto justify-center items-center">
                    <div className="page-heading py-8 md:py-12 ">
                        <h1 className="lg:text-5xl ">Track Your Applications & Resume Ratings</h1>
                        {!loadingResumes && resumes?.length === 0 ? (
                            <h2>No resumes found. Upload one to get feedback.</h2>
                        ) : (
                            <h2>Review your submissions and AI-powered feedback.</h2>
                        )}
                    </div>

                    {loadingResumes && (
                        <div className="flex flex-col items-center justify-center">
                            <img src="/images/resume-scan-2.gif" className="w-32 md:w-48" alt="Loading resumes..." />
                        </div>
                    )}

                    {!loadingResumes && resumes.length > 0 && (
                        <div className="resumes-section">
                            {resumesToDisplay.map((resume) => (
                                <ResumeCard
                                    key={resume.id}
                                    resume={resume}
                                    onDelete={handleDeleteResume}
                                />
                            ))}
                        </div>
                    )}

                    <div className="flex flex-col items-center justify-center mt-8 gap-6 w-full max-w-lg mx-auto">
                        {!loadingResumes && resumes.length > DISPLAY_LIMIT && (
                            <div className="flex justify-center">
                                {!showAll ? (
                                    <button
                                        className="primary-button w-fit text-base md:text-lg font-semibold"
                                        onClick={() => setShowAll(true)}
                                    >
                                        Show More ({remainingCount} more)
                                    </button>
                                ) : (
                                    <button
                                        className="secondary-button w-fit text-base md:text-lg font-semibold"
                                        onClick={() => setShowAll(false)}
                                    >
                                        Show Less
                                    </button>
                                )}
                            </div>
                        )}
                        <div className="flex flex-col sm:flex-row gap-4 w-full justify-center">
                            {/* Extension Button */}
                             <button
                                className="secondary-button w-full sm:w-auto text-base md:text-lg"
                                onClick={() => setIsModalOpen(true)}
                            >
                                Get Extension 🚀
                            </button>
                            <Link to="/upload" className="primary-button text-center w-full sm:w-auto text-base md:text-lg">
                                Upload Resume
                            </Link>
                            {!loadingResumes && resumes.length > 0 && (
                                <button
                                    className="secondary-button w-full sm:w-auto md:text-lg "
                                    onClick={handleDeleteAll}
                                >
                                    Delete All
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </section>
            
            {/* Modal Render */}
            <ExtensionModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
        </main>
    );
}