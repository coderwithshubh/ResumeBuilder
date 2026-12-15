
import { Plus, Trash2 } from "lucide-react";

const LanguagesForm = ({ data = [], onChange }) => {
    const languages = Array.isArray(data) ? data : [];

    const addLanguage = () => {
        onChange([...languages, ""]);
    };

    const updateLanguage = (index, value) => {
        const updated = languages.map((item, i) =>
            i === index ? value : item
        );

        onChange(updated);
    };

    const removeLanguage = (index) => {
        onChange(languages.filter((_, i) => i !== index));
    };

    const getLanguageName = (language) => {
        if (typeof language === "string") return language;
        return language?.name || "";
    };

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        Languages
                    </h3>
                    <p className="text-sm text-gray-500">
                        Add languages you can communicate in.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={addLanguage}
                    className="flex items-center gap-2 px-3 py-2 text-sm bg-green-100 text-green-700 rounded-lg hover:bg-green-200"
                >
                    <Plus className="size-4" />
                    Add
                </button>
            </div>

            <div className="space-y-3">
                {languages.map((language, index) => (
                    <div
                        key={index}
                        className="flex items-center gap-2"
                    >
                        <input
                            type="text"
                            value={getLanguageName(language)}
                            onChange={(e) =>
                                updateLanguage(index, e.target.value)
                            }
                            placeholder="Language (e.g. English)"
                            className="flex-1 px-3 py-2 text-sm border border-gray-300 rounded-lg"
                        />

                        <button
                            type="button"
                            onClick={() => removeLanguage(index)}
                            className="text-red-500 hover:text-red-700"
                            aria-label="Remove language"
                        >
                            <Trash2 className="size-4" />
                        </button>
                    </div>
                ))}
            </div>

            {languages.length === 0 && (
                <p className="text-sm text-gray-400 text-center py-5">
                    No languages added yet.
                </p>
            )}
        </div>
    );
};

export default LanguagesForm;
