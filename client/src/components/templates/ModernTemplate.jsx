
import { Mail, Phone, MapPin, Globe } from "lucide-react";
import { FaLinkedin, FaGithub } from "react-icons/fa";

const getEducationResult = (edu) => {
    const type = edu?.resultType || (edu?.gpa ? "gpa" : "");
    const value = edu?.result || edu?.gpa || "";

    if (!value || !type || type === "none") return "";

    const labels = {
        percentage: "Percentage",
        cgpa: "CGPA",
        sgpa: "SGPA",
        gpa: "GPA",
        grade: "Grade",
        marks: "Marks"
    };

    return `${labels[type] || "Result"}: ${value}${type === "percentage" ? "%" : ""}`;
};

const ModernTemplate = ({ data = {}, accentColor }) => {
    const personal = data.personal_info || {};

    const formatDate = (dateStr) => {
        if (!dateStr) return "";

        const [year, month] = dateStr.split("-");

        return new Date(year, month - 1).toLocaleDateString("en-US", {
            year: "numeric",
            month: "short"
        });
    };

    const getUrl = (value) => {
        if (typeof value !== "string" || !value.trim()) return "";

        const url = value.trim();

        return /^https?:\/\//i.test(url) ? url : `https://${url}`;
    };

    const github = personal.github || personal.website || "";
    const portfolio = personal.portfolio || "";

    const renderSkillGroups = () => {
        if (!Array.isArray(data.skills)) return [];

        return data.skills.map((skill, index) => {
            if (typeof skill === "string") {
                return {
                    id: index,
                    category: "",
                    items: [skill]
                };
            }

            if (skill && typeof skill === "object" && !Array.isArray(skill)) {
                return {
                    id: index,
                    category: skill.category || "",
                    items: Array.isArray(skill.items)
                        ? skill.items.filter(item => typeof item === "string")
                        : []
                };
            }

            return null;
        }).filter(skill => skill && skill.items.length > 0);
    };

    const skillGroups = renderSkillGroups();

    const certifications = Array.isArray(data.certifications)
        ? data.certifications.filter(item =>
            typeof item === "string" ||
            (item && typeof item === "object" && !Array.isArray(item))
        )
        : [];

    const languages = Array.isArray(data.languages) ? data.languages : [];

    const languageNames = languages
        .map(item =>
            typeof item === "string"
                ? item
                : item?.name || item?.language || ""
        )
        .map(name => typeof name === "string" ? name.trim() : "")
        .filter(Boolean);

    return (
        <div className="max-w-4xl mx-auto bg-white text-gray-800">

            {/* Header */}
            <header
                className="p-8 text-white"
                style={{ backgroundColor: accentColor }}
            >
                <h1 className="text-4xl font-light mb-3">
                    {personal.full_name || "Your Name"}
                </h1>

                {personal.profession && (
                    <p className="text-lg mb-4">
                        {personal.profession}
                    </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                    {personal.email && (
                        <div className="flex items-center gap-2">
                            <Mail className="size-4 shrink-0" />
                            <span>{personal.email}</span>
                        </div>
                    )}

                    {personal.phone && (
                        <div className="flex items-center gap-2">
                            <Phone className="size-4 shrink-0" />
                            <span>{personal.phone}</span>
                        </div>
                    )}

                    {personal.location && (
                        <div className="flex items-center gap-2">
                            <MapPin className="size-4 shrink-0" />
                            <span>{personal.location}</span>
                        </div>
                    )}

                    {personal.linkedin && (
                        <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href={getUrl(personal.linkedin)}
                            className="flex items-center gap-2 min-w-0 hover:underline"
                        >
                            <FaLinkedin className="size-4 shrink-0" />
                            <span className="break-all text-xs">
                                {personal.linkedin}
                            </span>
                        </a>
                    )}

                    {github && (
                        <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href={getUrl(github)}
                            className="flex items-center gap-2 min-w-0 hover:underline"
                        >
                            <FaGithub className="size-4 shrink-0" />
                            <span className="break-all text-xs">
                                {github}
                            </span>
                        </a>
                    )}

                    {portfolio && (
                        <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href={getUrl(portfolio)}
                            className="flex items-center gap-2 min-w-0 hover:underline"
                        >
                            <Globe className="size-4 shrink-0" />
                            <span className="break-all text-xs">
                                {portfolio}
                            </span>
                        </a>
                    )}
                </div>
            </header>

            <div className="p-8">

                {/* Professional Summary */}
                {data.professional_summary && (
                    <section className="mb-8">
                        <h2 className="text-2xl font-light mb-4 pb-2 border-b border-gray-200">
                            Professional Summary
                        </h2>

                        <p className="text-gray-700">
                            {data.professional_summary}
                        </p>
                    </section>
                )}

                {/* Experience */}
                {data.experience?.length > 0 && (
                    <section className="mb-8">
                        <h2 className="text-2xl font-light mb-6 pb-2 border-b border-gray-200">
                            Experience
                        </h2>

                        <div className="space-y-6">
                            {data.experience.map((exp, index) => (
                                <div
                                    key={exp?._id || index}
                                    className="relative pl-6 border-l"
                                    style={{ borderLeftColor: accentColor }}
                                >
                                    <div className="flex justify-between items-start mb-2">
                                        <div>
                                            <h3 className="text-xl font-medium text-gray-900">
                                                {exp.position}
                                            </h3>

                                            <p
                                                className="font-medium"
                                                style={{ color: accentColor }}
                                            >
                                                {exp.company}
                                            </p>
                                        </div>

                                        <div className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded">
                                            {formatDate(exp.start_date)} -{" "}
                                            {exp.is_current
                                                ? "Present"
                                                : formatDate(exp.end_date)}
                                        </div>
                                    </div>

                                    {exp.description && (
                                        <div className="text-gray-700 leading-relaxed mt-3 whitespace-pre-line">
                                            {exp.description}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Projects */}
                {data.project?.length > 0 && (
                    <section className="mb-8">
                        <h2 className="text-2xl font-light mb-4 pb-2 border-b border-gray-200">
                            Projects
                        </h2>

                        <div className="space-y-6">
                            {data.project.map((project, index) => (
                                <div
                                    key={project?._id || index}
                                    className="relative pl-6 border-l"
                                    style={{ borderLeftColor: accentColor }}
                                >
                                    <h3 className="text-lg font-medium text-gray-900">
                                        {project.name}
                                    </h3>

                                    {project.type && (
                                        <p
                                            className="text-sm font-medium mt-1"
                                            style={{ color: accentColor }}
                                        >
                                            {project.type}
                                        </p>
                                    )}

                                    {project.description && (
                                        <div className="text-gray-700 leading-relaxed text-sm mt-3">
                                            {project.description}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                <div className="grid sm:grid-cols-2 gap-8">

                    {/* Education */}
                    {data.education?.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-light mb-4 pb-2 border-b border-gray-200">
                                Education
                            </h2>

                            <div className="space-y-4">
                                {data.education.map((edu, index) => (
                                    <div key={edu?._id || index}>
                                        <h3 className="font-semibold text-gray-900">
                                            {edu.degree} {edu.field && `in ${edu.field}`}
                                        </h3>

                                        <p className="text-gray-700">
                                            {edu.institution}
                                        </p>

                                        <p className="text-sm text-gray-500">
                                            {formatDate(edu.graduation_date)}
                                        </p>

                                        {getEducationResult(edu) && (
                                            <p className="text-sm text-gray-500">
                                                {getEducationResult(edu)}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Skills */}
                    {skillGroups.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-light mb-4 pb-2 border-b border-gray-200">
                                Skills
                            </h2>

                            <div className="space-y-3">
                                {skillGroups.map(skill => (
                                    <div key={skill.id}>
                                        {skill.category && (
                                            <h3 className="font-semibold text-gray-900">
                                                {skill.category}
                                            </h3>
                                        )}

                                        <p className="text-gray-700 text-sm">
                                            {skill.items.join(", ")}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Certifications */}
                    {certifications.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-light mb-4 pb-2 border-b border-gray-200">
                                Certifications
                            </h2>

                            <div className="space-y-2">
                                {certifications.map((item, index) => (
                                    <div key={item?._id || index}>
                                        <span className="font-normal">
                                            {typeof item === "string"
                                                ? item
                                                : item?.name || item?.title || ""}
                                        </span>

                                        {typeof item === "object" && item &&
                                            [item.issuer, item.year].filter(Boolean).length > 0 && (
                                                <p className="text-sm text-gray-500">
                                                    {[item.issuer, item.year]
                                                        .filter(Boolean)
                                                        .join(" • ")}
                                                </p>
                                            )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Languages */}
                    {languageNames.length > 0 && (
                        <section>
                            <h2 className="text-2xl font-light mb-4 pb-2 border-b border-gray-200">
                                Languages
                            </h2>

                            <p className="text-gray-700">
                                {languageNames.join(", ")}
                            </p>
                        </section>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ModernTemplate;
