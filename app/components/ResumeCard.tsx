import { Link } from "react-router";
import ScoreCircle from "~/components/ScoreCircle";
import { useEffect, useState } from "react";
import { usePuterStore } from "~/lib/puter";

interface Resume {
  id: string;
  companyName: string;
  jobTitle: string;
  imagePath: string;
  feedback: {
    overallScore: number;
    updatedAt: string;
  };
}



const ResumeCard = ({ resume: { id, companyName, jobTitle, feedback, imagePath } }: { resume: Resume }) => {
  const { fs } = usePuterStore();
  const [resumeUrl, setResumeUrl] = useState("");

  useEffect(() => {
    const loadResume = async () => {
      if (!imagePath) return;
      const blob = await fs.read(imagePath);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      setResumeUrl(url);
    };

    loadResume();
  }, [imagePath]);

  return (
     <Link to={`/resume/${id}`} className="resume-card animate-in fade-in duration-1000">
     {/* Change 1: Ensure the header uses flex and aligns items */}
     <div className="resume-card-header flex flex-row justify-between items-center p-4 ">
         
         {/* Change 2: Ensure the title wrapper is flexible (flex-grow) and has a minimum width of zero (min-w-0) */}
         <div className="flex flex-col gap-2 flex-grow "> 
             {companyName && <h2 className="!text-black font-bold break-words">{companyName}</h2>}
             {jobTitle && <h3 className="text-lg break-words text-gray-500">{jobTitle}</h3>}
             {!companyName && !jobTitle && <h2 className="!text-black font-bold">Resume</h2>}
         </div>
         
         {/* Keep the score as non-shrinking */}
         <div className="flex-shrink-0">
             <ScoreCircle score={feedback.overallScore} />
         </div>
     </div>

      {resumeUrl && (
        <div className="gradient-border animate-in fade-in duration-1000">
          <div className="w-full h-full">
            <img
              src={resumeUrl}
              alt="resume"
              className="w-full h-[350px] max-sm:h-[300px] object-cover object-top"
            />
          </div>
        </div>
      )}

      {feedback?.updatedAt && (
        <p className="text-sm text-gray-500 mt-2 ml-1">
          Last feedback: {new Date(feedback.updatedAt).toLocaleDateString()}
        </p>
      )}
    </Link>

    
  );
};

export default ResumeCard;