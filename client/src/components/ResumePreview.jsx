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
                        margin: 0 !important;
                        padding: 0 !important;
                        background: white !important;
                        overflow: visible !important;
                    }

                    body {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    body * {
                        visibility: hidden !important;
                    }

                    #resume-preview,
                    #resume-preview * {
                        visibility: visible !important;
                    }

                    #resume-preview {
                        position: absolute !important;
                        top: 0 !important;
                        left: 0 !important;
                        width: 210mm !important;
                        max-width: none !important;
                        height: auto !important;
                        min-height: 0 !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        border: none !important;
                        box-shadow: none !important;
                        background: white !important;
                        overflow: visible !important;
                        box-sizing: border-box !important;
                    }

                    #resume-preview > div {
                        width: 100% !important;
                        max-width: none !important;
                        height: auto !important;
                        min-height: 0 !important;
                        margin: 0 !important;
                        box-sizing: border-box !important;
                    }

                    #resume-preview img {
                        max-width: 100% !important;
                    }

                    #resume-preview a {
                        color: inherit !important;
                        text-decoration: none !important;
                    }

                    #resume-preview h1,
                    #resume-preview h2,
                    #resume-preview h3 {
                        break-after: avoid;
                    }

                    #resume-preview li,
                    #resume-preview article {
                        break-inside: avoid;
                    }

                    #resume-preview section {
                        break-inside: auto;
                    }

                    #resume-preview,
                    #resume-preview * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    #resume-preview .professional-ats {
                        font-family: Arial, Helvetica, sans-serif !important;
                        font-size: 12px !important;
                        line-height: 1.4 !important;
                        color: #111827 !important;
                        background: white !important;
                        box-sizing: border-box !important;
                    }

                    #resume-preview .professional-ats section {
                        margin-bottom: 14px !important;
                    }

                    #resume-preview .professional-ats h1 {
                        font-size: 25px !important;
                    }

                    #resume-preview .professional-ats h2 {
                        font-size: 13px !important;
                        margin-bottom: 8px !important;
                    }

                    #resume-preview .professional-ats p,
                    #resume-preview .professional-ats li {
                        line-height: 1.4 !important;
                    }

                    #resume-preview .professional-ats a {
                        color: inherit !important;
                    }
                }
            `}</style>
        </div>
    );
};

export default ResumePreview;