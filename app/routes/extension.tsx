import { type FormEvent, useState, useEffect } from 'react';
import Navbar from "../components/Navbar";
import FileUploader from "../components/FileUploader";
import { usePuterStore } from "../lib/puter";
import { useNavigate, useLocation } from "react-router";
import { convertPdfToImage } from "../lib/pdf2img";
import { generateUUID } from "../lib/utils";
import { prepareInstructions } from "../../constants";

export const meta = () => ([
  { title: "ResuAlign | Upload" },
  { name: "description", content: "Upload your resume to start the analysis. Get an instant score, personalized feedback, and optimization tips from our AI." },
]);


const Upload = () => {
    const { fs, ai, kv } = usePuterStore();
    const navigate = useNavigate();
    const location = useLocation();

    const [companyName, setCompanyName] = useState('');
    const [jobTitle, setJobTitle] = useState('');
    const [jobDescription, setJobDescription] = useState('');

    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [file, setFile] = useState<File | null>(null);

    // Separate states for different types of errors for a cleaner UI
    const [formError, setFormError] = useState<string | null>(null);
    const [apiError, setApiError] = useState<string | null>(null);

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        setCompanyName(params.get('company-name') || '');
        setJobTitle(params.get('job-title') || '');
        setJobDescription(params.get('job-description') || '');
    }, [location.search]);

    const handleClearForm = () => {
        setStatusText('');
        setFile(null);
        setCompanyName('');
        setJobTitle('');
        setJobDescription('');
        setFormError(null);
        setApiError(null);
    }

    const handleFileSelect = (file: File | null) => {
        setFile(file);
        if (file) {
            setFormError(null);
        }
    }

    const handleAnalyze = async ({ companyName, jobTitle, jobDescription, file }: { companyName: string, jobTitle: string, jobDescription: string, file: File }) => {
        setIsProcessing(true);
        setApiError(null); // Clear previous API errors on a new attempt
        setStatusText('Uploading your resume...');

        try {
            const uploadedFile = await fs.upload([file]);
            if (!uploadedFile) throw new Error('Resume upload failed. Please try again.');

            setStatusText('Preparing your resume for analysis...');
            const imageFile = await convertPdfToImage(file);
            if (!imageFile.file) throw new Error(imageFile.error || 'Failed to process PDF.');

            setStatusText('Uploading resume preview...');
            const uploadedImage = await fs.upload([imageFile.file]);
            if (!uploadedImage) throw new Error('Image upload failed. Please try again.');

            setStatusText('Saving your information...');
            const uuid = generateUUID();
            const data = {
                id: uuid,
                resumePath: uploadedFile.path,
                imagePath: uploadedImage.path,
                companyName,
                jobTitle,
                jobDescription,
                feedback: '',
            };
            await kv.set(`resume:${uuid}`, JSON.stringify(data));

            setStatusText('AI is analyzing your resume...');
            const feedback = await ai.feedback(
                uploadedFile.path,
                prepareInstructions({ jobTitle, jobDescription, })
            );
            if (!feedback) throw new Error('Analysis failed. The AI could not provide feedback.');

            const feedbackText = typeof feedback.message.content === 'string'
                ? feedback.message.content
                : feedback.message.content[0]?.text || '';

            data.feedback = feedbackText;
            await kv.set(`resume:${uuid}`, JSON.stringify(data));

            setStatusText('Analysis complete! Redirecting...');
            navigate(`/resume/${uuid}`);

         }  catch (error) {
            // Log the full, structured error object to the console for internal debugging
            console.error("Analysis process failed with detailed error:", error);

            let errorMessage = "An unknown error occurred.";

            // New: Check for common properties in service errors or standard Error objects
            if (error instanceof Error) {
                // For standard JavaScript Errors (including those thrown explicitly)
                errorMessage = error.message;
            } else if (typeof error === 'object' && error !== null) {
                // Try to extract a message from service objects (e.g., Puter-specific error format)
                const serviceError = (error as any).error || error;
                if (typeof serviceError === 'string') {
                    errorMessage = serviceError;
                } else if (serviceError.message) {
                    errorMessage = serviceError.message;
                } else if (serviceError.detail) {
                    errorMessage = serviceError.detail; // Common in API responses
                }
            }
            
            // Set a user-friendly error message incorporating the details
            // Truncate long messages to prevent UI overflow.
            const userFacingError = errorMessage.length > 150 
                ? `${errorMessage.substring(0, 150)}...` 
                : errorMessage;
                
            setApiError(`Oops! Something went wrong. Please try again. (Details: ${userFacingError})`);
            setStatusText(''); // Clear progress text
        } finally {
            setIsProcessing(false);
        }
    }
    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setFormError(null); // Clear previous errors

        if (!file) {
            setFormError('Please upload your resume before analyzing.');
            return;
        }

                handleAnalyze({ companyName, jobTitle, jobDescription, file });

    }




    return (
        <main className="relative w-full min-h-screen bg-no-repeat bg-center bg-cover"
            style={{ backgroundImage: "url('/images/bg-main.svg')" }}>

        

            <section className="main-section px-4 sm:px-6 lg:px-8">
                <div className="page-heading py-8 md:py-12 w-full max-w-4xl">
                    <h1>Quick Resume Analysis</h1>

                    {isProcessing ? (
                        <div className="text-center mt-6">
                            <h3 className="text-indigo-600 font-semibold text-lg flex items-center justify-center">
                                {statusText}
                            </h3>
                            <img src="/images/resume-scan.gif" className="w-2xl max-w-md mx-auto mt-4 rounded-lg shadow-lg" alt="Processing resume..." />
                        </div>
                    ) : (
                        <>
                            <h2>Drop your resume for an ATS score and improvement tips</h2>

                            {apiError && (
                                <div className="bg-red-100 border-l-4 border-red-500 text-red-800 p-4 my-6 rounded-r-lg" role="alert">
                                    <p className="font-bold">Analysis Failed</p>
                                    <p>{apiError}</p>
                                </div>
                            )}

                            <form id="upload-form" onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8 w-full ">
                                {/* MODIFICATION: Changed md:grid-cols-2 to lg:grid-cols-2 to force 100% width on mobile/tablet */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 w-full">
                                    <div className="form-div">
                                        <label htmlFor="company-name" className='font-semibold'>Company Name</label>
                                        <input
                                            type="text"
                                            name="company-name"
                                            id="company-name"
                                            placeholder="eg. Google"
                                            value={companyName}
                                            onChange={(e) => setCompanyName(e.target.value)}
                                            className="w-full border-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"
                                        />
                                    </div>
                                    <div className="form-div">
                                        <label htmlFor="job-title" className='font-semibold'>Job Title</label>
                                        <input
                                            type="text"
                                            name="job-title"
                                            id="job-title"
                                            placeholder="eg. Software Engineer"
                                            value={jobTitle}
                                            onChange={(e) => setJobTitle(e.target.value)}
                                            className="w-full border-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"

                                        />
                                    </div>
                                </div>

                                <div className="form-div">
                                    <label htmlFor="job-description" className='font-semibold'>Job Description</label>
                                    <textarea
                                        rows={5}
                                        name="job-description"
                                        id="job-description"
                                        placeholder="Paste the job description here..."
                                        value={jobDescription}
                                        onChange={(e) => setJobDescription(e.target.value)}
                                        className="w-full border-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent"

                                    />
                                </div>

                                <div className="form-div">
                                    <label htmlFor="uploader" className='font-semibold'>Upload Resume (PDF only)</label>
                                    <div className="w-full border-2 border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent">                                       <FileUploader file={file} onFileSelect={handleFileSelect} />
                                    {formError && (
                                        <p className="text-red-500 text-sm mt-2">{formError}</p>
                                    )}

                                    </div>
                                   
                                </div>

                                <div className="flex flex-col sm:flex-row-reverse w-full gap-3 mt-4">
                                    <button className="primary-button w-full sm:w-auto" type="submit">
                                        Analyze Resume
                                    </button>
                                    <button className="secondary-button bg-gray-600 hover:bg-gray-700 w-full sm:w-auto" type="button" onClick={handleClearForm}>
                                        Clear Form
                                    </button>
                                </div>
                            </form>
                        </>
                    )}
                </div>
            </section>
        </main>
    )
}
export default extension;
