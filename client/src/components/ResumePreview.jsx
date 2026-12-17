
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
                        min-width: 0 !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        background: #ffffff !important;
                        overflow: visible !important;
                    }

                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    body.resume-printing * {
                        visibility: hidden !important;
                    }

                    body.resume-printing .resume-print-hidden {
                        display: none !important;
                    }

                    body.resume-printing .resume-print-ancestor {
                        display: contents !important;
                    }

                    body.resume-printing #resume-preview,
                    body.resume-printing #resume-preview * {
                        visibility: visible !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    body.resume-printing #resume-preview {
                        display: block !important;
                        position: static !important;
                        width: 210mm !important;
                        max-width: none !important;
                        height: auto !important;
                        min-height: 0 !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: 0 !important;
                        border-radius: 0 !important;
                        box-shadow: none !important;
                        background: #ffffff !important;
                        overflow: visible !important;
                        transform: none !important;
                        zoom: 1 !important;
                        box-sizing: border-box !important;
                    }

                    body.resume-printing #resume-preview > * {
                        width: 100% !important;
                        max-width: none !important;
                        height: auto !important;
                        min-height: 0 !important;
                        margin-left: auto !important;
                        margin-right: auto !important;
                        overflow: visible !important;
                        box-sizing: border-box !important;
                    }

                    body.resume-printing #resume-preview img {
                        max-width: 100% !important;
                        break-inside: avoid;
                        page-break-inside: avoid;
                    }

                    body.resume-printing #resume-preview a[href] {
                        color: inherit !important;
                        text-decoration: none !important;
                        cursor: pointer !important;
                    }

                    body.resume-printing #resume-preview h1,
                    body.resume-printing #resume-preview h2,
                    body.resume-printing #resume-preview h3,
                    body.resume-printing #resume-preview h4 {
                        break-after: avoid-page;
                        page-break-after: avoid;
                    }

                    body.resume-printing #resume-preview article,
                    body.resume-printing #resume-preview li {
                        break-inside: avoid-page;
                        page-break-inside: avoid;
                    }

                    body.resume-printing #resume-preview section {
                        break-inside: auto;
                        page-break-inside: auto;
                    }

                    body.resume-printing #resume-preview p {
                        orphans: 2;
                        widows: 2;
                    }
                }
            `}</style>
        </div>
    );
};

export default ResumePreview;
