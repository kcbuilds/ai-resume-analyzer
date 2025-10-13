import { Link, useNavigate, useParams, useLocation } from "react-router";
import { useEffect, useState } from "react";
import { usePuterStore } from "~/lib/puter";
import Summary from "~/components/Summary";
import ATS from "~/components/ATS";
import Details from "~/components/Details";


export const meta = () => ([
  { title: "ResuAlign | Feedback" },
  { name: "description", content: "View your AI resume feedback and score. Get detailed, section-by-section improvements to optimize your resume for any job application." },
]);

interface ATSFeedback {
    score: number;
    tips: string[];
}

interface Feedback {
    ATS: ATSFeedback;
    // Add any other feedback properties here
}



const Resume = () => {
    const { auth, isLoading, fs, kv } = usePuterStore();
    const { id } = useParams<{ id: string }>();
    const [imageUrl, setImageUrl] = useState<string>("");
    const [resumeUrl, setResumeUrl] = useState<string>("");
    const [feedback, setFeedback] = useState<Feedback | null>(null);
    const navigate = useNavigate();
    const location = useLocation();
    const fromPath = location.state?.from;


    useEffect(() => {
        if (!isLoading && !auth?.isAuthenticated) {
            navigate(`/auth?next=/resume/${id}`);
        }
    }, [isLoading, auth?.isAuthenticated, navigate, id]);

  const handleBack = () => {
    if (fromPath === '/extension') {
        navigate('/extension');
    } else {
        navigate('/');
    }
};

    useEffect(() => {
        const loadResumeData = async () => {
            if (!id) return;

            try {
                const resumeDataString = await kv.get(`resume:${id}`);
                if (!resumeDataString) return;

                const data = JSON.parse(resumeDataString);

                // Resume PDF
                if (data.resumePath) {
                    const resumeBlob = await fs.read(data.resumePath);
                    if (resumeBlob) {
                        const url = URL.createObjectURL(new Blob([resumeBlob], { type: "application/pdf" }));
                        setResumeUrl(url);
                    }
                }

                // Resume Image
                if (data.imagePath) {
                    const imageBlob = await fs.read(data.imagePath);
                    if (imageBlob) {
                        const url = URL.createObjectURL(imageBlob);
                        setImageUrl(url);
                    }
                }

                // Feedback
                if (data.feedback) {
                    let parsedFeedback: Feedback | null = null;
                    if (typeof data.feedback === "string") {
                        try {
                            parsedFeedback = JSON.parse(data.feedback);
                        } catch {
                            console.warn("Feedback is not valid JSON, using raw string.");
                            parsedFeedback = { ATS: { score: 0, tips: [] } }; // default structure
                        }
                    } else {
                        parsedFeedback = data.feedback;
                    }
                    setFeedback(parsedFeedback);
                }
            } catch (err) {
                console.error("Failed to load resume data:", err);
            }
        };

        loadResumeData();

        return () => {
            if (resumeUrl) URL.revokeObjectURL(resumeUrl);
            if (imageUrl) URL.revokeObjectURL(imageUrl);
        };
    }, [id, fs, kv, resumeUrl, imageUrl]);

    return (
        <main
            className="relative w-full min-h-screen bg-no-repeat bg-center bg-cover"
            style={{ backgroundImage: "url('/images/bg.jpg')" }}
        >
            <nav className="resume-nav p-4">
                <button 
        onClick={handleBack} 
        className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
      >
        &larr; Back 
      </button>
            </nav>

            <div className="flex flex-row w-full max-lg:flex-col-reverse">
                {/* Image Preview */}
                <section className="feedback-section bg-[url('/images/bg-small.svg')] bg-cover lg:h-fit lg:sticky lg:top-0 flex items-center justify-center py-8">
                    {imageUrl && resumeUrl ? (
                        <div className="animate-in fade-in duration-1000 gradient-border w-full max-w-xl">
                            <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                                <img
                                    src={imageUrl}
                                    className="w-full h-full object-contain rounded-2xl"
                                    alt="Resume preview"
                                />
                            </a>
                        </div>
                    ) : (
                        <img src="/images/resume-scan-2.gif" className="w-48" alt="Loading preview..." />
                    )}
                </section>

                {/* Feedback Section */}
                <section className="feedback-section flex-1 p-6">
                    <h2 className="text-4xl text-black font-bold mb-6">Resume Review</h2>

                    {feedback ? (
                        <div className="flex flex-col gap-8 animate-in fade-in duration-1000">
                            <Summary feedback={feedback} />
                            <ATS score={feedback.ATS?.score || 0} suggestions={feedback.ATS?.tips || []} />
                            <Details feedback={feedback} />
                        </div>
                    ) : (
                        <div className="flex justify-center">
                            <img src="/images/resume-scan-2.gif" className="w-full max-w-md" alt="Analyzing resume..." />
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
};

export default Resume;
