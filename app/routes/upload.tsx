import {type FormEvent, useState} from 'react'
import Navbar from "~/components/Navbar";
import FileUploader from "~/components/FileUploader";
import {usePuterStore} from "~/lib/puter";
import {useNavigate} from "react-router";
import {convertPdfToImage} from "~/lib/pdf2img";
import {generateUUID} from "~/lib/utils";
import {prepareInstructions} from "../../constants";

const Upload = () => {
    const { auth, isLoading, fs, ai, kv } = usePuterStore();
    const navigate = useNavigate();
    const [isProcessing, setIsProcessing] = useState(false);
    const [statusText, setStatusText] = useState('');
    const [file, setFile] = useState<File | null>(null);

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

    const handleAnalyze = async ({ companyName, jobTitle, jobDescription, file }: { companyName: string, jobTitle: string, jobDescription: string, file: File  }) => {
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

        if (!companyName) {
            alert('Please enter the company name.');
            return;
        }
        if (!jobTitle) {
            alert('Please enter the job title.');
            return;
        }
        if (!jobDescription) {
            alert('Please enter the job description.');
            return;
        }
        if (!file) {
            alert('Please upload your resume as a PDF file.');
            return;
        }

        setStatusText('Submitting your resume for analysis...');
        handleAnalyze({ companyName, jobTitle, jobDescription, file });
    }

    return (
       <main className="relative w-full min-h-screen bg-no-repeat bg-center bg-cover" 
      style={{ backgroundImage: "url('/images/bg.svg')" }}>
            <Navbar />

            <section className="main-section">
                <div className="page-heading py-16">
                    <h1>Smart feedback for your dream job</h1>
                    {isProcessing ? (
                        <>
                            <h2>{statusText}</h2>
                            <img src="/images/resume-scan.gif" className="w-full" />
                        </>
                    ) : (
                        <h2>Drop your resume for an ATS score and improvement tips</h2>
                    )}
                    {!isProcessing && (
                        <form id="upload-form" onSubmit={handleSubmit} className="flex flex-col gap-4 mt-8">
                            <div className="form-div">
                                <label htmlFor="company-name">Company Name</label>
                                <input type="text" name="company-name" className='border-1' placeholder="Company Name" id="company-name" />
                            </div>
                            <div className="form-div">
                                <label htmlFor="job-title">Job Title</label>
                                <input type="text" name="job-title" className='border-1' placeholder="Job Title" id="job-title" />
                            </div>
                            <div className="form-div">
                                <label htmlFor="job-description">Job Description</label>
                                <textarea rows={5} name="job-description" className='border-1' placeholder="Job Description" id="job-description" />
                            </div>

                            <div className="form-div">
                                <label htmlFor="uploader">Upload Resume</label>
                                <div className='border-1 flex w-full rounded-xl'>
                                    <FileUploader file={file} onFileSelect={handleFileSelect} />
                                </div>
                            
                            </div>

                            <div className="flex w-full gap-3">
                                <button className="primary-button w-full" type="submit">
                                    Analyze Resume
                                </button>
                                <button className="primary-button w-1/6" type="button" onClick={handleClearForm}>
                                    Clear Form
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </section>
        </main>
    )
}
export default Upload