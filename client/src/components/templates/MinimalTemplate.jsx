
import { Mail, Phone, MapPin, Globe } from "lucide-react";
import { FaLinkedin, FaGithub } from "react-icons/fa";

const formatDate = (dateStr) => {
    if (!dateStr) return "";

    const [year, month] = dateStr.split("-");

    return new Date(year, month - 1).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short"
    });
};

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

const getUrl = (value) => {
    if (!value || typeof value !== "string") return "";

    return /^https?:\/\//i.test(value)
        ? value.trim()
        : `https://${value.trim()}`;
};

const SectionTitle = ({ children }) => (
    <h2 className="text-[14px] font-bold uppercase tracking-[1px] text-gray-900 border-b border-gray-300 pb-1.5 mb-3">
        {children}
    </h2>
);

const MinimalTemplate = ({ data = {}, accentColor }) => {
    const personal = data.personal_info || {};

    const skills = Array.isArray(data.skills)
        ? data.skills.map((skill, index) => {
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
        }).filter(skill => skill && skill.items.length > 0)
        : [];

    const certifications = Array.isArray(data.certifications)
        ? data.certifications
        : [];

    const languages = Array.isArray(data.languages)
        ? data.languages
        : [];

    const languageNames = languages
        .map(item =>
            typeof item === "string"
                ? item
                : item?.name || item?.language || ""
        )
        .map(name => typeof name === "string" ? name.trim() : "")
        .filter(Boolean);

    return (
        <div
            className="minimal-template max-w-4xl mx-auto px-7 py-6 bg-white text-gray-900"
            style={{
                fontFamily: "Arial, Helvetica, sans-serif",
                fontSize: "13px",
                lineHeight: 1.4,
                boxSizing: "border-box"
            }}
        >
            {/* Header */}
            <header className="text-center mb-5">
                <h1
                    className="text-[26px] font-bold tracking-wide mb-1"
                    style={{ color: accentColor }}
                >
                    {personal.full_name || "Your Name"}
                </h1>

                {personal.profession && (
                    <p className="text-[15px] font-medium text-gray-700 mb-2">
                        {personal.profession}
                    </p>
                )}

                <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[12px] text-gray-600">
                    {personal.email && (
                        <span className="flex items-center gap-1">
                            <Mail className="size-3.5" />
                            {personal.email}
                        </span>
                    )}

                    {personal.phone && (
                        <span className="flex items-center gap-1">
                            <Phone className="size-3.5" />
                            {personal.phone}
                        </span>
                    )}

                    {personal.location && (
                        <span className="flex items-center gap-1">
                            <MapPin className="size-3.5" />
                            {personal.location}
                        </span>
                    )}

                    {personal.linkedin && (
                        <a
                            href={getUrl(personal.linkedin)}
                            data-pdf-link="linkedin"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 break-all hover:underline"
                        >
                            <FaLinkedin className="size-3.5 shrink-0" />
                            {personal.linkedin}
                        </a>
                    )}

                    {personal.github && (
                        <a
                            href={getUrl(personal.github)}
                            data-pdf-link="github"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 break-all hover:underline"
                        >
                            <FaGithub className="size-3.5 shrink-0" />
                            {personal.github}
                        </a>
                    )}

                    {personal.portfolio && (
                        <a
                            href={getUrl(personal.portfolio)}
                            data-pdf-link="portfolio"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 break-all hover:underline"
                        >
                            <Globe className="size-3.5 shrink-0" />
                            {personal.portfolio}
                        </a>
                    )}
                </div>
            </header>

            {/* Summary */}
            {data.professional_summary && (
                <section className="mb-4">
                    <SectionTitle>Professional Summary</SectionTitle>

                    <p className="text-[13px] leading-[1.45] text-gray-700">
                        {data.professional_summary}
                    </p>
                </section>
            )}

            {/* Skills */}
            {skills.length > 0 && (
                <section className="mb-4">
                    <SectionTitle>Technical Skills</SectionTitle>

                    <div className="space-y-2">
                        {skills.map(skill => (
                            <div key={skill.id}>
                                {skill.category && (
                                    <span className="font-bold text-[13px]">
                                        {skill.category}:{" "}
                                    </span>
                                )}

                                <span className="text-[13px] text-gray-700">
                                    {skill.items.join(", ")}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Experience */}
            {data.experience?.length > 0 && (
                <section className="mb-4">
                    <SectionTitle>Work Experience</SectionTitle>

                    <div className="space-y-3">
                        {data.experience.map((exp, index) => (
                            <div key={exp?._id || index}>
                                <div className="flex justify-between items-start gap-3">
                                    <div>
                                        <h3 className="font-bold text-[13px]">
                                            {exp.position}
                                        </h3>

                                        <p
                                            className="text-[13px] font-medium"
                                            style={{ color: accentColor }}
                                        >
                                            {exp.company}
                                        </p>
                                    </div>

                                    <p className="text-[12px] text-gray-600 shrink-0">
                                        {formatDate(exp.start_date)} -{" "}
                                        {exp.is_current
                                            ? "Present"
                                            : formatDate(exp.end_date)}
                                    </p>
                                </div>

                                {exp.description && (
                                    <div className="mt-1 text-[13px] text-gray-700 leading-[1.4] whitespace-pre-line">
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
                <section className="mb-4">
                    <SectionTitle>Projects</SectionTitle>

                    <div className="space-y-3">
                        {data.project.map((project, index) => (
                            <div key={project?._id || index}>
                                <h3 className="font-bold text-[13px]">
                                    {project.name}
                                </h3>

                                {project.type && (
                                    <p
                                        className="text-[12px] font-medium"
                                        style={{ color: accentColor }}
                                    >
                                        {project.type}
                                    </p>
                                )}

                                {project.description && (
                                    <p className="text-[13px] text-gray-700 leading-[1.4] mt-1">
                                        {project.description}
                                    </p>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Education */}
            {data.education?.length > 0 && (
                <section className="mb-4">
                    <SectionTitle>Education</SectionTitle>

                    <div className="space-y-2.5">
                        {data.education.map((edu, index) => (
                            <div
                                key={edu?._id || index}
                                className="flex justify-between items-start gap-3"
                            >
                                <div>
                                    <h3 className="font-bold text-[13px]">
                                        {edu.degree} {edu.field && `in ${edu.field}`}
                                    </h3>

                                    <p className="text-[13px] text-gray-700">
                                        {edu.institution}
                                    </p>

                                    {getEducationResult(edu) && (
                                        <p className="text-[12px] text-gray-600">
                                            {getEducationResult(edu)}
                                        </p>
                                    )}
                                </div>

                                <span className="text-[12px] text-gray-600 shrink-0">
                                    {formatDate(edu.graduation_date)}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
                <section className="mb-4">
                    <SectionTitle>Certifications</SectionTitle>

                    <div className="space-y-1.5">
                        {certifications.map((item, index) => (
                            <p
                                key={item?._id || index}
                                className="text-[13px] text-gray-700"
                            >
                                {typeof item === "string"
                                    ? item
                                    : item?.name || item?.title || ""}
                            </p>
                        ))}
                    </div>
                </section>
            )}

            {/* Languages */}
            {languageNames.length > 0 && (
                <section>
                    <SectionTitle>Languages</SectionTitle>

                    <p className="text-[13px] text-gray-700">
                        {languageNames.join(", ")}
                    </p>
                </section>
            )}
        </div>
    );
};

export default MinimalTemplate;
