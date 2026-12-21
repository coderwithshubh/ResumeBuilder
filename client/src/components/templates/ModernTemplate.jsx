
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

    const github = personal.github || "";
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

    const sectionHeadingClass =
        "text-[16px] font-bold mb-3 pb-1.5 border-b border-gray-200";

    return (
        <div
            className="modern-template max-w-4xl mx-auto bg-white text-gray-800"
            style={{
                fontFamily: "Arial, Helvetica, sans-serif",
                fontSize: "13px",
                lineHeight: 1.4,
                color: "#292929",
                boxSizing: "border-box"
            }}
        >
            {/* Header */}
            <header
                className="px-7 py-5 text-white"
                style={{ backgroundColor: accentColor }}
            >
                <h1 className="text-[26px] font-bold mb-1">
                    {personal.full_name || "Your Name"}
                </h1>

                {personal.profession && (
                    <p className="text-[15px] font-medium mb-3">
                        {personal.profession}
                    </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-[12px]">
                    {personal.email && (
                        <div className="flex items-center gap-2 min-w-0">
                            <Mail className="size-3.5 shrink-0" />
                            <span className="break-all">{personal.email}</span>
                        </div>
                    )}

                    {personal.phone && (
                        <div className="flex items-center gap-2">
                            <Phone className="size-3.5 shrink-0" />
                            <span>{personal.phone}</span>
                        </div>
                    )}

                    {personal.location && (
                        <div className="flex items-center gap-2 min-w-0">
                            <MapPin className="size-3.5 shrink-0" />
                            <span>{personal.location}</span>
                        </div>
                    )}

                    {personal.linkedin && (
                        <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href={getUrl(personal.linkedin)}
                            data-pdf-link="linkedin"
                            className="flex items-center gap-2 min-w-0 hover:underline"
                        >
                            <FaLinkedin className="size-3.5 shrink-0" />
                            <span className="break-all">{personal.linkedin}</span>
                        </a>
                    )}

                    {github && (
                        <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href={getUrl(github)}
                            data-pdf-link="github"
                            className="flex items-center gap-2 min-w-0 hover:underline"
                        >
                            <FaGithub className="size-3.5 shrink-0" />
                            <span className="break-all">{github}</span>
                        </a>
                    )}

                    {portfolio && (
                        <a
                            target="_blank"
                            rel="noopener noreferrer"
                            href={getUrl(portfolio)}
                            data-pdf-link="portfolio"
                            className="flex items-center gap-2 min-w-0 hover:underline"
                        >
                            <Globe className="size-3.5 shrink-0" />
                            <span className="break-all">{portfolio}</span>
                        </a>
                    )}
                </div>
            </header>

            <main className="px-7 py-5">

                {/* Professional Summary */}
                {data.professional_summary && (
                    <section className="mb-5">
                        <h2
                            className={sectionHeadingClass}
                            style={{ color: accentColor }}
                        >
                            Professional Summary
                        </h2>

                        <p className="text-[13px] text-gray-700 leading-[1.45]">
                            {data.professional_summary}
                        </p>
                    </section>
                )}

                {/* Experience */}
                {data.experience?.length > 0 && (
                    <section className="mb-5">
                        <h2
                            className={sectionHeadingClass}
                            style={{ color: accentColor }}
                        >
                            Experience
                        </h2>

                        <div className="space-y-4">
                            {data.experience.map((exp, index) => (
                                <div
                                    key={exp?._id || index}
                                    className="relative pl-4 border-l-2"
                                    style={{ borderLeftColor: accentColor }}
                                >
                                    <div className="flex justify-between items-start gap-3 mb-1">
                                        <div className="min-w-0">
                                            <h3 className="text-[14px] font-bold text-gray-900">
                                                {exp.position}
                                            </h3>

                                            <p
                                                className="text-[13px] font-semibold"
                                                style={{ color: accentColor }}
                                            >
                                                {exp.company}
                                            </p>
                                        </div>

                                        <div className="text-[11px] text-gray-600 bg-gray-100 px-2 py-1 rounded shrink-0">
                                            {formatDate(exp.start_date)} -{" "}
                                            {exp.is_current
                                                ? "Present"
                                                : formatDate(exp.end_date)}
                                        </div>
                                    </div>

                                    {exp.description && (
                                        <div className="text-[13px] text-gray-700 leading-[1.45] mt-1 whitespace-pre-line">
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
                    <section className="mb-5">
                        <h2
                            className={sectionHeadingClass}
                            style={{ color: accentColor }}
                        >
                            Projects
                        </h2>

                        <div className="space-y-4">
                            {data.project.map((project, index) => (
                                <div
                                    key={project?._id || index}
                                    className="relative pl-4 border-l-2"
                                    style={{ borderLeftColor: accentColor }}
                                >
                                    <h3 className="text-[14px] font-bold text-gray-900">
                                        {project.name}
                                    </h3>

                                    {project.type && (
                                        <p
                                            className="text-[12px] font-semibold mt-0.5"
                                            style={{ color: accentColor }}
                                        >
                                            {project.type}
                                        </p>
                                    )}

                                    {project.description && (
                                        <div className="text-[13px] text-gray-700 leading-[1.4] mt-1 whitespace-pre-line">
                                            {project.description}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-7 gap-y-5">

                    {/* Education */}
                    {data.education?.length > 0 && (
                        <section>
                            <h2
                                className={sectionHeadingClass}
                                style={{ color: accentColor }}
                            >
                                Education
                            </h2>

                            <div className="space-y-3">
                                {data.education.map((edu, index) => (
                                    <div key={edu?._id || index}>
                                        <h3 className="text-[13px] font-bold text-gray-900">
                                            {edu.degree} {edu.field && `in ${edu.field}`}
                                        </h3>

                                        <p className="text-[13px] text-gray-700">
                                            {edu.institution}
                                        </p>

                                        <p className="text-[12px] text-gray-600">
                                            {formatDate(edu.graduation_date)}
                                        </p>

                                        {getEducationResult(edu) && (
                                            <p className="text-[12px] text-gray-600">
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
                            <h2
                                className={sectionHeadingClass}
                                style={{ color: accentColor }}
                            >
                                Skills
                            </h2>

                            <div className="space-y-3">
                                {skillGroups.map(skill => (
                                    <div key={skill.id}>
                                        {skill.category && (
                                            <h3 className="text-[13px] font-bold text-gray-900 mb-0.5">
                                                {skill.category}
                                            </h3>
                                        )}

                                        <p className="text-[13px] text-gray-700 leading-[1.4]">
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
                            <h2
                                className={sectionHeadingClass}
                                style={{ color: accentColor }}
                            >
                                Certifications
                            </h2>

                            <div className="space-y-2">
                                {certifications.map((item, index) => (
                                    <div key={item?._id || index}>
                                        <span className="text-[13px] text-gray-800">
                                            {typeof item === "string"
                                                ? item
                                                : item?.name || item?.title || ""}
                                        </span>

                                        {typeof item === "object" && item &&
                                            [item.issuer, item.year].filter(Boolean).length > 0 && (
                                                <p className="text-[12px] text-gray-600">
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
                            <h2
                                className={sectionHeadingClass}
                                style={{ color: accentColor }}
                            >
                                Languages
                            </h2>

                            <p className="text-[13px] text-gray-700">
                                {languageNames.join(", ")}
                            </p>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
};

export default ModernTemplate;
