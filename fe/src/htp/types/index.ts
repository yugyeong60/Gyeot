// HTP Types

// API Response Types
export interface HtpApiResponse {
    status: string;
    analysis_summary: string;
    psychological_report: PsychologicalReport;
}

export interface PsychologicalReport {
    title: string;
    summary: string;
    sections: ReportSection[];
    advice: string;
    disclaimer: string;
}

export interface ReportSection {
    subtitle: string;
    content: string;
}

// Internal Types for UI
export interface HtpImageFiles {
    house: File | null;
    tree: File | null;
    person: File | null;
}

export interface HtpImagePreviews {
    house: string | null;
    tree: string | null;
    person: string | null;
}
