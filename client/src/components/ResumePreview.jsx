
import ClassicTemplate from "./templates/ClassicTemplate";
import ModernTemplate from "./templates/ModernTemplate";
import MinimalTemplate from "./templates/MinimalTemplate";
import MinimalImageTemplate from "./templates/MinimalImageTemplate";
import ProfessionalATSTemplate from "./templates/ProfessionalATSTemplate";

const ResumePreview = ({
    data,
    template,
    accentColor,
    classes = ""
}) => {
    const renderTemplate = () => {
        const templateProps = {
            data: {
                ...data,
                certifications: Array.isArray(data?.certifications)
                    ? data.certifications
                    : [],
                languages: Array.isArray(data?.languages)
                    ? data.languages
                    : []
            },
            accentColor
        };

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
        <div className="w-full min-w-0 bg-gray-100">
            <div
                id="resume-preview"
                className={`w-full min-w-0 bg-white border border-gray-200 print:border-none print:shadow-none ${classes}`}
            >
                {renderTemplate()}
            </div>

            <style>{`
                @page {
                    size: A4 portrait;
                    margin: 0;
                }

                @media print {
                    html,
                    body {
                        width: 210mm !important;
                        min-height: 297mm !important;
                        height: auto !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        overflow: visible !important;
                        background: #ffffff !important;
                    }

                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    /* Hide all elements outside the resume. */
                    body.resume-printing * {
                        visibility: hidden !important;
                    }

                    body.resume-printing #resume-preview,
                    body.resume-printing #resume-preview * {
                        visibility: visible !important;
                    }

                    /* A4 page dimensions. */
                    body.resume-printing #resume-preview {
                        display: block !important;
                        position: absolute !important;
                        top: 0 !important;
                        left: 0 !important;

                        width: 210mm !important;
                        min-width: 210mm !important;
                        max-width: 210mm !important;

                        height: auto !important;
                        min-height: 0 !important;
                        max-height: none !important;

                        margin: 0 !important;
                        padding: 0 !important;

                        border: none !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;

                        background: #ffffff !important;
                        overflow: visible !important;

                        transform: none !important;
                        box-sizing: border-box !important;

                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    /* Make selected template use full A4 width. */
                    body.resume-printing #resume-preview > * {
                        display: block !important;
                        width: 100% !important;
                        min-width: 0 !important;
                        max-width: 100% !important;

                        margin-left: 0 !important;
                        margin-right: 0 !important;

                        box-sizing: border-box !important;
                    }

                    /* Image adjustment. */
                    body.resume-printing #resume-preview img {
                        max-width: 100% !important;
                        height: auto !important;
                        object-fit: contain !important;
                    }

                    /* Avoid splitting headings from their content. */
                    body.resume-printing #resume-preview h1,
                    body.resume-printing #resume-preview h2,
                    body.resume-printing #resume-preview h3,
                    body.resume-printing #resume-preview h4 {
                        break-after: avoid-page !important;
                        page-break-after: avoid !important;
                    }

                    /* Preserve colors while printing. */
                    body.resume-printing #resume-preview,
                    body.resume-printing #resume-preview * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default ResumePreview;

