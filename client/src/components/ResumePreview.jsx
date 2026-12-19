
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
        <div className="w-full bg-gray-100">
            <div
                id="resume-preview"
                className={`bg-white border border-gray-200 print:border-none print:shadow-none ${classes}`}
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
                        height: 297mm !important;
                        min-height: 297mm !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        overflow: hidden !important;
                        background: #ffffff !important;
                    }

                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    /* Hide the editor and every element outside the resume. */
                    body.resume-printing * {
                        visibility: hidden !important;
                    }

                    body.resume-printing #resume-preview,
                    body.resume-printing #resume-preview * {
                        visibility: visible !important;
                    }

                    /* A4 width is 794px at the browser's 96dpi print scale. */
                    body.resume-printing #resume-preview {
                        display: block !important;
                        position: absolute !important;
                        top: 18px !important;
                        left: 0 !important;
                        width: 794px !important;
                        max-width: none !important;
                        min-width: 0 !important;
                        height: auto !important;
                        min-height: 0 !important;
                        max-height: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: 0 !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;
                        background: #ffffff !important;
                        overflow: visible !important;
                        transform: none !important;
                        transform-origin: top left !important;
                        box-sizing: border-box !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    /* Keep only the three approved profile hyperlinks. */
                    body.resume-printing #resume-preview a[data-pdf-link="github"],
                    body.resume-printing #resume-preview a[data-pdf-link="linkedin"],
                    body.resume-printing #resume-preview a[data-pdf-link="portfolio"] {
                        color: inherit !important;
                        text-decoration: underline !important;
                        pointer-events: auto !important;
                    }

                    body.resume-printing #resume-preview img {
                        max-width: 100% !important;
                        height: auto !important;
                        object-fit: cover;
                    }

                    body.resume-printing #resume-preview h1,
                    body.resume-printing #resume-preview h2,
                    body.resume-printing #resume-preview h3,
                    body.resume-printing #resume-preview h4 {
                        break-after: avoid-page !important;
                        page-break-after: avoid !important;
                    }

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
