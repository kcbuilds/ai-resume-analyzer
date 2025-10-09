import {type FormEvent, useState} from 'react'
// import Navbar from "~/components/Navbar"; // REMOVED
import FileUploader from "~/components/FileUploader";
import {usePuterStore} from "~/lib/puter";
import {useNavigate} from "react-router";
import {convertPdfToImage} from "~/lib/pdf2img";
import {generateUUID} from "~/lib/utils";
import {prepareInstructions} from "../../constants";

const extension = () => {
    // All hooks and state variables remain the same
    const { auth, isLoading, fs, ai, kv } = usePuterStore();
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [file, setFile] = useState<File | null>(null);

    // --- FUNCTION LOGIC (Copied from original, no changes needed) ---
    
    // Clear form handler
    const handleClearForm = () => {
        setStatusText('');
        setFile(null);
        const form = document.getElementById('upload-form') as HTMLFormElement | null;
        if (form) {
            form.reset();
        }
    }

    const handleFileSelect = (file: File | null) => {
        setFile(file)
    }

    const handleAnalyze = async ({ companyName, jobTitle, jobDescription, file }: { companyName: string, jobTitle: string, jobDescription: string, file: File  }) => {
        setIsProcessing(true);
        setStatusText('Uploading your resume...');
        const uploadedFile = await fs.upload([file]);
        if (!uploadedFile) {
            setIsProcessing(false);
            setStatusText('Resume upload failed. Please try again.');
            return;
        }

        setStatusText('Converting your resume to an image...');
        const imageFile = await convertPdfToImage(file);
        if (!imageFile.file) {
            setIsProcessing(false);
            setStatusText(imageFile.error ? `PDF conversion error: ${imageFile.error}` : 'Failed to convert PDF to image. Please upload a valid PDF.');
            return;
        }

        setStatusText('Uploading resume preview image...');
        const uploadedImage = await fs.upload([imageFile.file]);
        if (!uploadedImage) {
            setIsProcessing(false);
            setStatusText('Image upload failed. Please try again.');
            return;
        }

        setStatusText('Saving your data...');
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

        setStatusText('Analyzing your resume...');
        const feedback = await ai.feedback(
            uploadedFile.path,
            prepareInstructions({ jobTitle, jobDescription, })
        );
        if (!feedback) {
            setIsProcessing(false);
            setStatusText('Analysis failed. Please try again later.');
            return;
        }

        const feedbackText = typeof feedback.message.content === 'string'
            ? feedback.message.content
            : feedback.message.content[0]?.text || '';

        data.feedback = feedbackText;
        await kv.set(`resume:${uuid}`, JSON.stringify(data));
        setStatusText('Analysis complete! Redirecting to your dashboard...');
        setIsProcessing(false);
        navigate(`/resume/${uuid}`);
    }

    const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget.closest('form');
        if (!form) {
            setStatusText('Form not found. Please refresh and try again.');
            return;
        }
        const formData = new FormData(form);

        const companyName = formData.get('company-name')?.toString().trim();
        const jobTitle = formData.get('job-title')?.toString().trim();
        const jobDescription = formData.get('job-description')?.toString().trim();

        setStatusText('Submitting your resume for analysis...');
        handleAnalyze({ companyName: companyName || '', jobTitle: jobTitle || '', jobDescription: jobDescription || '', file: file! });
    }
    // ------------------------------------------------------------------

    return (
        // Removed: main tag background image and min-h-screen
        <div className="w-full p-4 bg-[url('/images/bg.svg')] bg-no-repeat bg-center bg-cover min-h-screen"> 
            <section className="main-section">
                
                {/* 1. COMPACT HEADING/STATUS */}
                <div className="page-heading pt-4 pb-4">
                    <h1 className="text-xl font-bold">Quick Resume Analysis</h1>
                    {isProcessing ? (
                        <div className="mt-4 text-center">
                            <h2 className="text-sm text-gray-600">{statusText}</h2>
                            <img src="/images/resume-scan.gif" className="w-full mt-4" alt="Scanning..." />
                        </div>
                    ) : (
                        <h2 className="text-sm text-gray-500">Match your resume to the job description.</h2>
                    )}
                </div>

                {/* 2. COMPACT FORM */}
                {!isProcessing && (
                    <form id="upload-form" onSubmit={handleSubmit} className="flex flex-col gap-3 ">
                        
                        {/* Company Name */}
                        <div className="form-div w-full">
                            <label htmlFor="company-name" className="text-sm font-medium">Company Name</label>
                            <input type="text" name="company-name" className='border-1 p-2 w-full text-sm' placeholder="Company" id="company-name" />
                        </div>
                        
                        {/* Job Title */}
                        <div className="form-div w-full">
                            <label htmlFor="job-title" className="text-sm font-medium">Job Title</label>
                            <input type="text" name="job-title" className='border-1 p-2 w-full text-sm' placeholder="Title" id="job-title" />
                        </div>
                        
                        {/* Job Description (Smaller textarea) */}
                        <div className="form-div w-full">
                            <label htmlFor="job-description" className="text-sm font-medium">Job Description</label>
                            <textarea rows={3} name="job-description" className='border-1 p-2 w-full text-sm' placeholder="Paste the Job Description here..." id="job-description" />
                        </div>

                        {/* File Uploader */}
                        <div className="form-div w-full">
                            <label htmlFor="uploader" className="text-sm font-medium ">Upload Resume (PDF)</label>
                            <div className='border-1 flex w-full rounded-xl '>
                                <FileUploader file={file} onFileSelect={handleFileSelect} />
                            </div>
                        </div>

                        {/* Buttons (Side-by-side) */}
                        <div className="flex w-full gap-2 mt-2">
                            <button className="primary-button py-2 text-sm" type="submit">
                                Analyze Resume
                            </button>
                            <button className="secondary-button  py-2 text-sm " type="button" onClick={handleClearForm}>
                                Clear
                            </button>
                        </div>
                    </form>
                )}
            </section>
        </div>
    )
}

export default extension