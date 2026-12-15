
import {
    User,
    Mail,
    Phone,
    MapPin,
    BriefcaseBusiness,
    Globe
} from "lucide-react";

import { FaLinkedin, FaGithub } from "react-icons/fa";

const PersonalInfoForm = ({
    data = {},
    onChange,
    removeBackground,
    setRemoveBackground
}) => {
    const handleChange = (field, value) => {
        onChange({
            ...data,
            [field]: value
        });
    };

    const fields = [
        {
            key: "full_name",
            label: "Full Name",
            icon: User,
            type: "text",
            required: true
        },
        {
            key: "email",
            label: "Email Address",
            icon: Mail,
            type: "email",
            required: true
        },
        {
            key: "phone",
            label: "Phone Number",
            icon: Phone,
            type: "tel"
        },
        {
            key: "location",
            label: "Location",
            icon: MapPin,
            type: "text"
        },
        {
            key: "profession",
            label: "Profession",
            icon: BriefcaseBusiness,
            type: "text"
        },
        {
            key: "linkedin",
            label: "LinkedIn Profile",
            icon: FaLinkedin,
            type: "url",
            placeholder: "https://linkedin.com/in/username"
        },
        {
            key: "github",
            label: "GitHub Profile",
            icon: FaGithub,
            type: "url",
            placeholder: "https://github.com/username"
        },
        {
            key: "portfolio",
            label: "Portfolio Website",
            icon: Globe,
            type: "url",
            placeholder: "https://yourportfolio.com"
        }
    ];

    return (
        <div>
            <h3 className="text-lg font-semibold text-gray-900">
                Personal Information
            </h3>

            <p className="text-sm text-gray-600">
                Get Started with the personal information
            </p>

            {/* Profile image */}
            <div className="flex items-center gap-2">
                <label>
                    {data.image ? (
                        <img
                            src={
                                typeof data.image === "string"
                                    ? data.image
                                    : URL.createObjectURL(data.image)
                            }
                            alt="user-image"
                            className="w-16 h-16 rounded-full object-cover mt-5 ring ring-slate-300 hover:opacity-80"
                        />
                    ) : (
                        <div className="inline-flex items-center gap-2 mt-5 text-slate-600 hover:text-slate-700 cursor-pointer">
                            <User className="size-10 p-2.5 border rounded-full" />
                            Upload user image
                        </div>
                    )}

                    <input
                        type="file"
                        accept="image/jpeg, image/png"
                        className="hidden"
                        onChange={(e) => {
                            const file = e.target.files?.[0];

                            if (file) {
                                handleChange("image", file);
                            }

                            // Allow selecting the same file again
                            e.target.value = "";
                        }}
                    />
                </label>

                {/* Remove background */}
                {data.image && typeof data.image === "object" && (
                    <div className="flex flex-col gap-1 pl-4 text-sm">
                        <p>Remove Background</p>

                        <label className="relative inline-flex items-center cursor-pointer text-gray-900 gap-3">
                            <input
                                type="checkbox"
                                className="sr-only peer"
                                onChange={() =>
                                    setRemoveBackground((prev) => !prev)
                                }
                                checked={Boolean(removeBackground)}
                            />

                            <div className="w-9 h-5 bg-slate-300 rounded-full peer peer-checked:bg-green-600 transition-colors duration-200" />

                            <span className="dot absolute left-1 top-1 w-3 h-3 bg-white rounded-full transition-transform duration-200 ease-in-out peer-checked:translate-x-4" />
                        </label>
                    </div>
                )}
            </div>

            {/* Personal information fields */}
            {fields.map((field) => {
                const Icon = field.icon;

                // Older resumes stored GitHub URL in "website".
                const fieldValue =
                    field.key === "github"
                        ? data.github || data.website || ""
                        : data[field.key] || "";

                return (
                    <div
                        key={field.key}
                        className="space-y-1 mt-5"
                    >
                        <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
                            <Icon className="size-4" />

                            {field.label}

                            {field.required && (
                                <span className="text-red-500">*</span>
                            )}
                        </label>

                        <input
                            type={field.type}
                            value={fieldValue}
                            onChange={(e) =>
                                handleChange(field.key, e.target.value)
                            }
                            className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors text-sm"
                            placeholder={
                                field.placeholder ||
                                `Enter your ${field.label.toLowerCase()}`
                            }
                            required={Boolean(field.required)}
                        />
                    </div>
                );
            })}
        </div>
    );
};

export default PersonalInfoForm;
