
import { useState } from "react";
import { Plus, Sparkles, X } from "lucide-react";

const SkillsForm = ({ data = [], onChange }) => {
    const [category, setCategory] = useState("");
    const [skillsInput, setSkillsInput] = useState("");

    const addSkillCategory = () => {
        const categoryName = category.trim();

        const skillItems = skillsInput
            .split(",")
            .map((skill) => skill.trim())
            .filter(Boolean);

        if (!categoryName || skillItems.length === 0) {
            return;
        }

        const newCategory = {
            category: categoryName,
            items: [...new Set(skillItems)]
        };

        onChange([...data, newCategory]);

        setCategory("");
        setSkillsInput("");
    };

    const removeSkillCategory = (indexToRemove) => {
        onChange(
            data.filter((_, index) => index !== indexToRemove)
        );
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter") {
            e.preventDefault();
            addSkillCategory();
        }
    };

    return (
        <div className="space-y-4">

            {/* Heading */}

            <div>
                <h3 className="flex items-center gap-2 text-lg font-semibold text-gray-900">
                    Skills
                </h3>

                <p className="text-sm text-gray-500">
                    Add your technical and soft skills by category.
                </p>
            </div>

            {/* Category Input */}

            <div className="space-y-2">

                <label className="block text-sm font-medium text-gray-700">
                    Category Name
                </label>

                <input
                    type="text"
                    placeholder="e.g., Languages and Database"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                />

            </div>

            {/* Skills Input */}

            <div className="space-y-2">

                <label className="block text-sm font-medium text-gray-700">
                    Skills
                </label>

                <textarea
                    placeholder="e.g., Java, Python, MySQL, Spring Boot"
                    className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 resize-y"
                    rows={3}
                    value={skillsInput}
                    onChange={(e) => setSkillsInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                />

                <p className="text-xs text-gray-500">
                    Separate multiple skills using commas.
                </p>

            </div>

            {/* Add Button */}

            <button
                type="button"
                onClick={addSkillCategory}
                disabled={!category.trim() || !skillsInput.trim()}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <Plus className="size-4" />
                Add Category
            </button>

            {/* Added Categories */}

            {data.length > 0 ? (
                <div className="space-y-3">

                    {data.map((skillGroup, index) => {

                        const categoryName =
                            typeof skillGroup === "string"
                                ? ""
                                : skillGroup.category || "";

                        const skillItems =
                            typeof skillGroup === "string"
                                ? [skillGroup]
                                : Array.isArray(skillGroup.items)
                                    ? skillGroup.items
                                    : [];

                        return (
                            <div
                                key={skillGroup.id || index}
                                className="flex items-start justify-between gap-3 rounded-lg bg-blue-50 px-3 py-3"
                            >

                                <div className="min-w-0">

                                    {categoryName && (
                                        <p className="font-semibold text-blue-900">
                                            {categoryName}
                                        </p>
                                    )}

                                    <p className="mt-1 text-sm text-blue-800 break-words">
                                        {skillItems.join(", ")}
                                    </p>

                                </div>

                                <button
                                    type="button"
                                    onClick={() => removeSkillCategory(index)}
                                    aria-label={`Remove ${categoryName || "skill category"}`}
                                    className="shrink-0 rounded-full p-1 hover:bg-blue-200 transition-colors"
                                >
                                    <X className="w-4 h-4 text-blue-700" />
                                </button>

                            </div>
                        );
                    })}

                </div>
            ) : (
                <div className="text-center py-6 text-gray-500">

                    <Sparkles className="w-10 h-10 mx-auto mb-2 text-gray-300" />

                    <p>No skill categories added yet.</p>

                    <p className="text-sm">
                        Add your technical and soft skills above.
                    </p>

                </div>
            )}

            {/* Tip */}

            <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-sm text-blue-800">
                    <strong>Tip:</strong> Add relevant categories such as
                    Languages and Database, Visualization and BI,
                    Analytics Concepts, and Soft Skills.
                </p>
            </div>

        </div>
    );
};

export default SkillsForm;
