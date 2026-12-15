
import { GraduationCap, Plus, Trash2, ChevronDown } from "lucide-react";

const RESULT_TYPES = [
    { value: "percentage", label: "Percentage" },
    { value: "cgpa", label: "CGPA" },
    { value: "sgpa", label: "SGPA" },
    { value: "gpa", label: "GPA" },
    { value: "grade", label: "Grade" },
    { value: "marks", label: "Marks" },
    { value: "none", label: "None" }
];

const EducationForm = ({ data = [], onChange }) => {

    const addEducation = () => {
        const newEducation = {
            institution: "",
            degree: "",
            field: "",
            graduation_date: "",
            resultType: "",
            result: "",
            gpa: ""
        };

        onChange([...data, newEducation]);
    };

    const removeEducation = (index) => {
        const updated = data.filter((_, i) => i !== index);
        onChange(updated);
    };

    // Update one or multiple fields in a single state update.
    const updateEducation = (index, updates) => {
        const updated = [...data];

        updated[index] = {
            ...updated[index],
            ...updates
        };

        onChange(updated);
    };

    const getResultType = (education) => {
        if (education.resultType) {
            return education.resultType;
        }

        // Support existing resumes containing only GPA.
        if (education.gpa) {
            return "gpa";
        }

        return "";
    };

    const getResultValue = (education) => {
        if (
            education.result !== undefined &&
            education.result !== null &&
            education.result !== ""
        ) {
            return education.result;
        }

        return education.gpa || "";
    };

    const handleResultTypeChange = (index, newType) => {
        const education = data[index];
        const currentResult = getResultValue(education);

        updateEducation(index, {
            resultType: newType,
            result: newType === "none" ? "" : currentResult,

            // Preserve compatibility with old GPA records.
            gpa: newType === "gpa" ? currentResult : ""
        });
    };

    const handleResultChange = (index, value) => {
        const education = data[index];
        const resultType = getResultType(education);

        updateEducation(index, {
            result: value,
            gpa: resultType === "gpa" ? value : ""
        });
    };

    return (
        <div className="space-y-6">

            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                        Education
                    </h3>

                    <p className="text-sm text-gray-500">
                        Add your education details
                    </p>
                </div>

                <button
                    type="button"
                    onClick={addEducation}
                    className="flex items-center gap-2 px-3 py-1 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
                >
                    <Plus className="size-4" />
                    Add Education
                </button>
            </div>

            {/* Empty State */}
            {data.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                    <GraduationCap className="w-12 h-12 mx-auto mb-3 text-gray-300" />

                    <p>No education added yet.</p>

                    <p className="text-sm">
                        Click "Add Education" to get started.
                    </p>
                </div>
            ) : (

                /* Education List */
                <div className="space-y-4">
                    {data.map((education, index) => {
                        const selectedResultType =
                            getResultType(education);

                        const resultValue =
                            getResultValue(education);

                        const isResultDisabled =
                            !selectedResultType ||
                            selectedResultType === "none";

                        return (
                            <div
                                key={education._id || index}
                                className="p-4 border border-gray-200 rounded-lg space-y-3"
                            >

                                {/* Education Header */}
                                <div className="flex justify-between items-start">
                                    <h4 className="font-medium">
                                        Education #{index + 1}
                                    </h4>

                                    <button
                                        type="button"
                                        onClick={() => removeEducation(index)}
                                        className="text-red-500 hover:text-red-700 transition-colors"
                                        aria-label={`Remove education ${index + 1}`}
                                    >
                                        <Trash2 className="size-4" />
                                    </button>
                                </div>

                                {/* Basic Education Fields */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                                    <input
                                        value={education.institution || ""}
                                        onChange={(e) =>
                                            updateEducation(index, {
                                                institution: e.target.value
                                            })
                                        }
                                        type="text"
                                        placeholder="Institution Name"
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                    />

                                    <input
                                        value={education.degree || ""}
                                        onChange={(e) =>
                                            updateEducation(index, {
                                                degree: e.target.value
                                            })
                                        }
                                        type="text"
                                        placeholder="Degree (e.g., Bachelor's, Master's)"
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                    />

                                    <input
                                        value={education.field || ""}
                                        onChange={(e) =>
                                            updateEducation(index, {
                                                field: e.target.value
                                            })
                                        }
                                        type="text"
                                        placeholder="Field of Study"
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                    />

                                    <input
                                        value={education.graduation_date || ""}
                                        onChange={(e) =>
                                            updateEducation(index, {
                                                graduation_date: e.target.value
                                            })
                                        }
                                        type="month"
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400"
                                    />

                                </div>

                                {/* Academic Result */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">

                                    {/* Result Type Dropdown */}
                                    <div className="relative">
                                        <select
                                            value={selectedResultType}
                                            onChange={(e) =>
                                                handleResultTypeChange(
                                                    index,
                                                    e.target.value
                                                )
                                            }
                                            className="w-full appearance-none px-3 py-2 pr-9 text-sm border border-gray-300 rounded-lg outline-none bg-white focus:ring-2 focus:ring-blue-100 focus:border-blue-400 cursor-pointer"
                                        >
                                            <option value="">
                                                Select Result Type
                                            </option>

                                            {RESULT_TYPES.map((type) => (
                                                <option
                                                    key={type.value}
                                                    value={type.value}
                                                >
                                                    {type.label}
                                                </option>
                                            ))}
                                        </select>

                                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 size-4 text-gray-500 pointer-events-none" />
                                    </div>

                                    {/* Result Value */}
                                    <input
                                        value={resultValue}
                                        onChange={(e) =>
                                            handleResultChange(
                                                index,
                                                e.target.value
                                            )
                                        }
                                        type="text"
                                        disabled={isResultDisabled}
                                        placeholder={
                                            !selectedResultType
                                                ? "Select result type first"
                                                : selectedResultType === "percentage"
                                                    ? "Enter percentage (e.g. 88.20)"
                                                    : selectedResultType === "cgpa"
                                                        ? "Enter CGPA (e.g. 8.85)"
                                                        : selectedResultType === "sgpa"
                                                            ? "Enter SGPA (e.g. 9.20)"
                                                            : selectedResultType === "gpa"
                                                                ? "Enter GPA (e.g. 3.8)"
                                                                : selectedResultType === "grade"
                                                                    ? "Enter grade (e.g. A+)"
                                                                    : selectedResultType === "marks"
                                                                        ? "Enter marks (e.g. 450/500)"
                                                                        : "Result not applicable"
                                        }
                                        className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-400 disabled:bg-gray-100 disabled:text-gray-400"
                                    />

                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

        </div>
    );
};

export default EducationForm;
