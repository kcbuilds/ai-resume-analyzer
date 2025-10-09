// home.tsx

import type { Route } from "./+types/home";
import Navbar from "~/components/Navbar";
import ResumeCard from "~/components/ResumeCard";
import {usePuterStore} from "~/lib/puter";
import {Link, useNavigate} from "react-router";
import {useEffect, useState} from "react";

// The limit for initial resume display
const DISPLAY_LIMIT = 6;

// ... (meta function remains unchanged)

export default function Home() {
  const { auth, kv } = usePuterStore();
  const navigate = useNavigate();
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [loadingResumes, setLoadingResumes] = useState(false);
  const [showAll, setShowAll] = useState(false); 

  useEffect(() => {
    if(!auth.isAuthenticated) navigate('/auth?next=/');
  }, [auth.isAuthenticated])

  const loadResumes = async () => {
    setLoadingResumes(true);

    const resumes = (await kv.list('resume:*', true)) as KVItem[];

    const parsedResumes = resumes?.map((resume) => (
        JSON.parse(resume.value) as Resume
    ))

    setResumes(parsedResumes || []);
    setLoadingResumes(false);
  }

  // --- SINGLE RESUME DELETE LOGIC ---
  const handleDeleteResume = async (resumeId: string) => {
    const key = `resume:${resumeId}`; 
    try {
        await kv.delete(key);
        
        // Wipe the analysis from local state immediately
        setResumes(prevResumes => prevResumes.filter(r => r.id !== resumeId));
        console.log(`Resume ${resumeId} deleted successfully and analysis wiped.`);
    } catch (error) {
        console.error("Failed to delete resume:", error);
    }
  };
  // ----------------------------------

  // --- NEW: DELETE ALL LOGIC (Uses kv.flush() similar to wipe.tsx) ---
  const handleDeleteAll = async () => {
    if (window.confirm("WARNING: Are you absolutely sure you want to delete ALL resumes, feedback, and associated data? This action cannot be undone.")) {
        try {
            // kv.flush() deletes ALL key-value data for the user, wiping all resume feedback.
            // Note: If you also need to delete all user files (as wipe.tsx does), 
            // you would need access to the filesystem (fs) and a list of all files.
            await kv.flush(); 

            // Clear the local state to update the UI
            setResumes([]);
            setShowAll(false); // Reset view state
            console.log("All application data has been wiped.");
        } catch (error) {
            console.error("Failed to wipe all data:", error);
            alert("Failed to delete all data. Check console for details.");
        }
    }
  };
  // ------------------------------------------------------------------

  useEffect(() => {
    loadResumes()
  }, []);

  const resumesToDisplay = showAll ? resumes : resumes.slice(0, DISPLAY_LIMIT);
  const remainingCount = resumes.length - DISPLAY_LIMIT;

  return <main className="relative w-full min-h-screen bg-no-repeat bg-center bg-cover" 
      style={{ backgroundImage: "url('/images/bg.svg')" }}>
    <Navbar />

    <section className="main-section">
      <div className="page-heading py-16">
        <h1>Track Your Applications & Resume Ratings</h1>
        {!loadingResumes && resumes?.length === 0 ? (
            <h2>No resumes found. Upload your first resume to get feedback.</h2>
        ): (
          <h2>Review your submissions and check AI-powered feedback.</h2>
        )}
      </div>
      {loadingResumes && (
          <div className="flex flex-col items-center justify-center">
            <img src="/images/resume-scan-2.gif" className="w-[200px]" />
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

      {/* --- BUTTONS SECTION --- */}
      <div className="flex flex-col items-center justify-center mt-6 gap-4">
        {/* SHOW MORE/LESS BUTTONS */}
        {!loadingResumes && resumes.length > DISPLAY_LIMIT && (
          <div className="flex justify-center gap-4">
            {!showAll && (
              <button 
                className="primary-button w-fit text-lg font-semibold" 
                onClick={() => setShowAll(true)}
              >
                Show More ({remainingCount} more)
              </button>
            )}
            {showAll && (
              <button 
                className="primary-button w-fit text-lg font-semibold bg-gray-600 hover:bg-gray-700" 
                onClick={() => setShowAll(false)}
              >
                Show Less
              </button>
            )}
          </div>
        )}

        {/* UPLOAD & DELETE ALL BUTTONS (Visible when resumes exist or not) */}
        <div className="flex gap-4 w-full justify-center">
            <Link to="/upload" className="primary-button w-fit  text-xl font-semibold">
              Upload Resume
            </Link>

            {/* NEW: DELETE ALL BUTTON */}
            {!loadingResumes && resumes.length > 0 && (
                <button 
                  className="bg-red-600 text-white px-6 py-3 rounded-4xl font-semibold hover:bg-red-700 transition"
                  onClick={handleDeleteAll}
                >
                  Delete All Resumes
                </button>
            )}
        </div>
        
      </div>
      {/* ------------------------- */}
      
    </section>
  </main>
}