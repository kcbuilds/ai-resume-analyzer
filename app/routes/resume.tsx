import {Link, useNavigate, useParams} from "react-router";
import {useEffect, useState} from "react";
import {usePuterStore} from "../lib/puter";
import Summary from "../components/Summary";
import ATS from "../components/ATS";
import Details from "../components/Details";

export const meta = () => ([
    { title: 'Resumind | Review ' },
    { name: 'description', content: 'Detailed overview of your resume' },
])

const Resume = () => {
    const { auth, isLoading, fs, kv } = usePuterStore();
    const { id } = useParams();
    const [imageUrl, setImageUrl] = useState('');
    const [resumeUrl, setResumeUrl] = useState('');
    // Ensure Feedback type is correct, or use 'any' temporarily if it's external
    const [feedback, setFeedback] = useState<any | null>(null); 
    const navigate = useNavigate();

    useEffect(() => {
        if(!isLoading && !auth.isAuthenticated) navigate(`/auth?next=/resume/${id}`);
    }, [isLoading])

    useEffect(() => {
        const loadResume = async () => {
            const resume = await kv.get(`resume:${id}`);

            if(!resume) return;

            const data = JSON.parse(resume);

            const resumeBlob = await fs.read(data.resumePath);
            if(!resumeBlob) return;

            const pdfBlob = new Blob([resumeBlob], { type: 'application/pdf' });
            const url = URL.createObjectURL(pdfBlob);
            setResumeUrl(url);

            const imageBlob = await fs.read(data.imagePath);
            if(!imageBlob) return;
            const imgUrl = URL.createObjectURL(imageBlob);
            setImageUrl(imgUrl);

            // --- CRITICAL FIX: Parse the JSON string before setting state ---
            let parsedFeedback = null;
            if (data.feedback && typeof data.feedback === 'string') {
                try {
                    parsedFeedback = JSON.parse(data.feedback);
                } catch (e) {
                    console.error("Failed to parse feedback JSON:", e);
                }
            }
            setFeedback(parsedFeedback);
            console.log({resumeUrl: url, imageUrl: imgUrl, feedback: parsedFeedback });
        }

        loadResume();
        // Cleanup function for object URLs
        return () => {
            if(resumeUrl) URL.revokeObjectURL(resumeUrl);
            if(imageUrl) URL.revokeObjectURL(imageUrl);
        }
    }, [id]);

    return (
         <main className="relative w-full min-h-screen bg-no-repeat bg-center bg-cover" 
      style={{ backgroundImage: "url('/images/bg.jpg')" }}>
            <nav className="resume-nav">
                <Link to="/" className="back-button">
                    <img src="/icons/back.svg" alt="logo" className="w-2.5 h-2.5" />
                    <span className="text-gray-800 text-sm font-semibold">Back to Homepage</span>
                </Link>
            </nav>
            <div className="flex flex-row w-full max-lg:flex-col-reverse">
                {/* IMPROVED RESPONSIVENESS: Image Section */}
                <section className="feedback-section bg-[url('/images/bg-small.svg') bg-cover lg:h-[100vh] lg:sticky lg:top-0 items-center justify-center py-8">
                    {imageUrl && resumeUrl && (
                        <div className="animate-in fade-in duration-1000 gradient-border max-sm:m-0 h-[90%] max-wxl:h-fit w-fit">
                            <a href={resumeUrl} target="_blank" rel="noopener noreferrer">
                                <img
                                    src={imageUrl}
                                    className="w-full h-full object-contain rounded-2xl"
                                    title="resume"
                                />
                            </a>
                        </div>
                    )}
                </section>
                <section className="feedback-section">
                    <h2 className="text-4xl !text-black font-bold">Resume Review</h2>
                    {feedback ? (
                        <div className="flex flex-col gap-8 animate-in fade-in duration-1000">
                            <Summary feedback={feedback} />
                            {/* SAFE ACCESS: Use optional chaining */}
                            <ATS score={feedback?.ATS?.score || 0} suggestions={feedback?.ATS?.tips || []} />
                            <Details feedback={feedback} />
                        </div>
                    ) : (
                        <img src="/images/resume-scan-2.gif" className="w-full" />
                    )}
                </section>
            </div>
        </main>
    )
}
export default Resume