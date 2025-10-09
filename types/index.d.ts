// Define the structure for tips that have full explanations (Tone, Content, Structure, Skills)
export interface DetailedTip {
  type: "good" | "improve";
  tip: string;
  explanation: string;
}

// Define the structure for basic tips (ATS)
export interface BasicTip {
  type: "good" | "improve";
  tip: string;
}

// Define the Feedback interface, including the optional 'summary' field for samples
export interface Feedback {
  overallScore: number;

  summary?: {
    score: number;
    text: string;
  };

  ATS: {
    score: number;
    tips: BasicTip[];
  };
  toneAndStyle: {
    score: number;
    tips: DetailedTip[];
  };
  content: {
    score: number;
    tips: DetailedTip[];
  };
  structure: {
    score: number;
    tips: DetailedTip[];
  };
  skills: {
    score: number;
    tips: DetailedTip[];
  };
}

// ✅ Resume interface (includes createdAt/updatedAt to fix your error)
export interface Resume {
  id: string;
  companyName?: string;
  jobTitle?: string;
  imagePath: string; // Preview image
  resumePath: string; // Full PDF
  feedback: Feedback;

  createdAt?: string | Date;
  updatedAt?: string | Date;
  feedbackUsed?: boolean;
}

// Needed for kv.list in Home.tsx
export interface KVItem {
  key: string;
  value: string; // JSON string of Resume
}
