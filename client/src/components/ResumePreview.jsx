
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

                    /* Hide the complete application */
                    body.resume-printing * {
                        visibility: hidden !important;
                    }

                    /* Show only the resume */
                    body.resume-printing #resume-preview,
                    body.resume-printing #resume-preview * {
                        visibility: visible !important;
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    /* A4 resume positioning */
                    body.resume-printing #resume-preview {
                        display: block !important;

                        position: absolute !important;

                        top: 0 !important;
                        left: 50% !important;

                        width: 210mm !important;
                        max-width: none !important;
                        min-width: 0 !important;

                        height: auto !important;
                        min-height: 0 !important;
                        max-height: none !important;

                        margin: 0 !important;
                        padding: 0 !important;

                        border: none !important;
                        border-radius: 0 !important;

                        background: #ffffff !important;
                        box-shadow: none !important;

                        overflow: visible !important;

                        zoom: 1 !important;

                        /*
                         * Keep the resume centered.
                         * Dynamic scale is calculated in resumePdf.js.
                         */
                        transform:
                            translateX(-50%)
                            scale(var(--resume-print-scale, 1)) !important;

                        transform-origin: top center !important;

                        box-sizing: border-box !important;
                    }

                    /* Preserve existing template hyperlinks */
                    body.resume-printing #resume-preview a[href] {
                        visibility: visible !important;

                        color: inherit !important;
                        text-decoration: underline !important;

                        pointer-events: auto !important;

                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }

                    /* Preserve profile images */
                    body.resume-printing #resume-preview img {
                        max-width: 100% !important;
                        height: auto !important;

                        object-fit: cover;

                        print-color-adjust: exact !important;
                        -webkit-print-color-adjust: exact !important;
                    }

                    /* Keep headings with their following content */
                    body.resume-printing #resume-preview h1,
                    body.resume-printing #resume-preview h2,
                    body.resume-printing #resume-preview h3,
                    body.resume-printing #resume-preview h4 {
                        break-after: avoid-page !important;
                        page-break-after: avoid !important;
                    }

                    /* Avoid unnecessary splitting of small sections */
                    body.resume-printing #resume-preview article,
                    body.resume-printing #resume-preview li {
                        break-inside: avoid-page;
                        page-break-inside: avoid;
                    }

                    /* Preserve colors and backgrounds */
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
