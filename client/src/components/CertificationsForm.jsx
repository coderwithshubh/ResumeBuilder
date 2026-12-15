
import { Plus, Trash2 } from "lucide-react";

const getCertificationName = (certification) => {
    if (typeof certification === "string") {
        return certification;
    }

    if (certification && typeof certification === "object") {
        return (
            certification.name ||
            certification.title ||
            certification.certificateName ||
            certification.certification ||
            ""
        );
    }

    return "";
};

const CertificationsForm = ({ data = [], onChange }) => {

    const certifications = Array.isArray(data)
        ? data.map(getCertificationName)
        : [];

    const displayedCertifications =
        certifications.length > 0 ? certifications : [""];

    const handleCertificationChange = (index, value) => {
        const updatedCertifications = [...displayedCertifications];
        updatedCertifications[index] = value;

        onChange(updatedCertifications);
    };

    const addCertification = () => {
        onChange([...displayedCertifications, ""]);
    };

    const removeCertification = (index) => {
        const updatedCertifications = displayedCertifications.filter(
            (_, i) => i !== index
        );

        onChange(updatedCertifications);
    };

    return (
        <div className="space-y-6">

            {/* Heading */}
            <div className="flex items-center justify-between gap-4">

                <div>
                    <h2 className="text-lg font-normal text-gray-800">
                        Certifications
                    </h2>

                    <p className="text-sm font-normal text-gray-500 mt-1">
                        Add your certifications and achievements.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={addCertification}
                    className="flex items-center gap-2 px-4 py-2 rounded-lg
                    bg-green-100 text-green-700 hover:bg-green-200
                    transition-all text-sm font-normal"
                >
                    <Plus size={18} />
                    Add
                </button>

            </div>

            {/* Certification Fields */}
            <div className="space-y-3">

                {displayedCertifications.map((certification, index) => (
                    <div
                        key={index}
                        className="flex items-center gap-3 p-4
                        border border-gray-200 rounded-xl bg-white"
                    >

                        <div className="flex-1 space-y-2">

                            <label className="text-sm font-normal text-gray-600">
                                Certification #{index + 1}
                            </label>

                            <input
                                type="text"
                                value={certification}
                                onChange={(e) =>
                                    handleCertificationChange(
                                        index,
                                        e.target.value
                                    )
                                }
                                placeholder="Enter certification name"
                                className="w-full px-4 py-3 rounded-lg
                                border border-gray-300 outline-none
                                focus:border-blue-500 focus:ring-1
                                focus:ring-blue-500 transition-all
                                text-sm font-normal"
                            />

                        </div>

                        <button
                            type="button"
                            onClick={() => removeCertification(index)}
                            title="Remove certification"
                            className="mt-6 p-2 text-red-500
                            hover:bg-red-50 rounded-lg transition-all"
                        >
                            <Trash2 size={19} />
                        </button>

                    </div>
                ))}

            </div>

            {certifications.length === 0 && (
                <p className="text-xs font-normal text-gray-400">
                    Add multiple certifications using the Add button.
                </p>
            )}

        </div>
    );
};

export default CertificationsForm;
