import ClassicTemplate from "./templates/ClassicTemplate";
import ModernTemplate from "./templates/ModernTemplate";
import MinimalTemplate from "./templates/MinimalTemplate";
import MinimalImageTemplate from "./templates/MinimalImageTemplate";
import ProfessionalATSTemplate from "./templates/ProfessionalATSTemplate";

import ATSPrintLayout from "./ATSPrintLayout";

const ResumePreview = ({
    data,
    template,
    accentColor,
    classes = "",
}) => {
    const templateProps = {
        data: {
            ...data,

            certifications: Array.isArray(data?.certifications)
                ? data.certifications
                : [],

            languages: Array.isArray(data?.languages)
                ? data.languages
                : [],
        },

        accentColor,
    };

    const renderTemplate = () => {
        switch (template) {
            case "modern":
                return <ModernTemplate {...templateProps} />;

            case "minimal":
                return <MinimalTemplate {...templateProps} />;

            case "minimal-image":
                return <MinimalImageTemplate {...templateProps} />;

            case "professional-ats":
                return <ProfessionalATSTemplate {...templateProps} />;

            case "classic":
            default:
                return <ClassicTemplate {...templateProps} />;
        }
    };

    return (
        <div className="w-full bg-gray-100 resume-preview-shell">

            {/* NORMAL WEBSITE RESUME PREVIEW */}

            <div
                id="resume-preview"
                className={`bg-white border border-gray-200 print:border-none print:shadow-none ${classes}`}
            >
                {renderTemplate()}
            </div>

            {/* ATS-OPTIMIZED PRINT VERSION */}

            <div className="ats-print-only">
                <ATSPrintLayout
                    data={templateProps.data}
                    accentColor={accentColor}
                />
            </div>

            <style>{`
                /* Hide ATS layout during normal website preview */

                .ats-print-only {
                    display: none;
                }

                /* A4 page configuration */

                @page {
                    size: A4 portrait;
                    margin: 12mm;
                }

                @media print {

                    html,
                    body,
                    #root {
                        width: 100% !important;
                        min-width: 0 !important;
                        height: auto !important;
                        min-height: 0 !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: #ffffff !important;
                        overflow: visible !important;
                    }

                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    /* Hide the normal application and preview */

                    body * {
                        visibility: hidden !important;
                    }

                    #resume-preview,
                    #resume-preview * {
                        visibility: hidden !important;
                    }

                    /* Show only the ATS print layout */

                    .ats-print-only,
                    .ats-print-only * {
                        visibility: visible !important;
                    }

                    .ats-print-only {
                        display: block !important;
                        position: static !important;
                        width: 100% !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: #ffffff !important;
                    }

                    /* Main document */

                    #resume-print-document {
                        display: block !important;
                        width: 100% !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;

                        color: #111827 !important;
                        background: #ffffff !important;

                        font-family: Arial, Helvetica, sans-serif !important;
                        font-size: 10.5pt !important;
                        line-height: 1.4 !important;

                        box-sizing: border-box !important;
                    }

                    /* Header */

                    #resume-print-document .ats-print-header {
                        text-align: center !important;
                        margin-bottom: 14pt !important;
                    }

                    #resume-print-document h1 {
                        margin: 0 0 3pt !important;
                        font-size: 21pt !important;
                        line-height: 1.2 !important;
                        font-weight: 700 !important;
                    }

                    #resume-print-document .ats-print-role {
                        margin: 0 0 5pt !important;
                        font-size: 11pt !important;
                        font-weight: 600 !important;
                    }

                    /* Contact details */

                    #resume-print-document .ats-print-contact {
                        display: flex !important;
                        flex-wrap: wrap !important;
                        justify-content: center !important;
                        gap: 3pt 9pt !important;
                        font-size: 9pt !important;
                    }

                    #resume-print-document .ats-print-contact a {
                        color: #111827 !important;
                        text-decoration: none !important;
                    }

                    /* Resume sections */

                    #resume-print-document .ats-print-section {
                        display: block !important;
                        margin: 0 0 10pt !important;
                    }

                    #resume-print-document h2 {
                        margin: 0 0 5pt !important;
                        padding: 0 0 3pt !important;

                        border-bottom: 1px solid #6b7280 !important;

                        color: #111827 !important;
                        font-size: 10.5pt !important;
                        font-weight: 700 !important;
                        letter-spacing: 0.3pt !important;

                        break-after: avoid-page !important;
                        page-break-after: avoid !important;
                    }

                    /* Paragraphs */

                    #resume-print-document p {
                        margin: 0 0 3pt !important;
                        white-space: pre-wrap !important;
                        overflow-wrap: anywhere !important;
                    }

                    /* Individual experience, project and education entries */

                    #resume-print-document article {
                        margin: 0 0 6pt !important;

                        break-inside: avoid-page !important;
                        page-break-inside: avoid !important;
                    }

                    #resume-print-document .ats-print-item-title {
                        font-weight: 700 !important;
                    }

                    #resume-print-document .ats-print-description {
                        white-space: pre-wrap !important;
                        overflow-wrap: anywhere !important;
                    }

                    /* Avoid unwanted layout restrictions */

                    .resume-preview-shell {
                        position: static !important;
                        display: block !important;
                        width: 100% !important;
                        max-width: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: #ffffff !important;
                        overflow: visible !important;
                    }

                    /* Ensure the original template is not printed */

                    #resume-preview {
                        display: none !important;
                    }

                    /* Keep ATS print text readable */

                    #resume-print-document,
                    #resume-print-document * {
                        box-sizing: border-box !important;
                    }

                    #resume-print-document a {
                        overflow-wrap: anywhere !important;
                    }

                }
            `}</style>
        </div>
    );
};

export default ResumePreview;