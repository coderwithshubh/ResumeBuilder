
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

    const suffix = type === "percentage" ? "%" : "";

    return `${labels[type] || "Result"}: ${value}${suffix}`;
};

const SectionHeading = ({ children, accentColor }) => (
    <h2
        className="text-[14px] font-bold mb-3 pb-1.5 border-b"
        style={{
            color: accentColor,
            borderColor: accentColor
        }}
    >
        {children}
    </h2>
);

const ClassicTemplate = ({ data = {}, accentColor }) => {
    const personal = data?.personal_info || {};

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
            className="classic-template max-w-4xl mx-auto px-7 py-6 bg-white text-gray-800"
            style={{
                fontFamily: "Arial, Helvetica, sans-serif",
                fontSize: "13px",
                lineHeight: 1.4,
                color: "#292929",
                boxSizing: "border-box"
            }}
        >
            {/* Header */}
            <header className="text-center mb-5">
                <h1
                    className="text-[24px] font-bold mb-1"
                    style={{ color: accentColor }}
                >
                    {personal.full_name || "Your Name"}
                </h1>

                {personal.profession && (
                    <p className="text-[15px] font-semibold mb-2">
                        {personal.profession}
                    </p>
                )}

                <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[12px] text-gray-600">
                    {personal.email && (
                        <div className="flex items-center gap-1">
                            <Mail className="size-3.5" />
                            <span>{personal.email}</span>
                        </div>
                    )}

                    {personal.phone && (
                        <div className="flex items-center gap-1">
                            <Phone className="size-3.5" />
                            <span>{personal.phone}</span>
                        </div>
                    )}

                    {personal.location && (
                        <div className="flex items-center gap-1">
                            <MapPin className="size-3.5" />
                            <span>{personal.location}</span>
                        </div>
                    )}

                    {personal.linkedin && (
                        <a
                            href={getUrl(personal.linkedin)}
                            data-pdf-link="linkedin"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 break-all hover:underline"
                        >
                            <FaLinkedin
                                className="size-3.5 shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{personal.linkedin}</span>
                        </a>
                    )}

                    {github && (
                        <a
                            href={getUrl(github)}
                            data-pdf-link="github"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 break-all hover:underline"
                        >
                            <FaGithub
                                className="size-3.5 shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{github}</span>
                        </a>
                    )}

                    {portfolio && (
                        <a
                            href={getUrl(portfolio)}
                            data-pdf-link="portfolio"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 break-all hover:underline"
                        >
                            <Globe
                                className="size-3.5 shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{portfolio}</span>
                        </a>
                    )}
                </div>
            </header>

            {/* Professional Summary */}
            {data.professional_summary && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        PROFESSIONAL SUMMARY
                    </SectionHeading>

                    <p className="text-[13px] text-gray-700 leading-[1.4]">
                        {data.professional_summary}
                    </p>
                </section>
            )}

            {/* Technical Skills */}
            {skillGroups.length > 0 && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        TECHNICAL SKILLS
                    </SectionHeading>

                    <div className="space-y-2">
                        {skillGroups.map(skill => (
                            <div key={skill.id}>
                                {skill.category && (
                                    <h3 className="font-bold text-[13px] text-gray-900 mb-0.5">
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

            {/* Work Experience */}
            {data.experience?.length > 0 && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        WORK EXPERIENCE
                    </SectionHeading>

                    <div className="space-y-3">
                        {data.experience.map((exp, index) => (
                            <div
                                key={exp?._id || index}
                                className="border-l-[3px] pl-3"
                                style={{ borderColor: accentColor }}
                            >
                                <div className="flex justify-between items-start gap-3 mb-1">
                                    <div>
                                        <h3 className="font-bold text-[13px] text-gray-900">
                                            {exp.position}
                                        </h3>

                                        <p className="text-[13px] text-gray-700 font-medium">
                                            {exp.company}
                                        </p>
                                    </div>

                                    <div className="text-right text-[12px] text-gray-600 shrink-0">
                                        <p>
                                            {formatDate(exp.start_date)} -{" "}
                                            {exp.is_current
                                                ? "Present"
                                                : formatDate(exp.end_date)}
                                        </p>
                                    </div>
                                </div>

                                {exp.description && (
                                    <div className="text-[13px] text-gray-700 leading-[1.4] whitespace-pre-line">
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
                    <SectionHeading accentColor={accentColor}>
                        PROJECTS
                    </SectionHeading>

                    <div className="space-y-2.5">
                        {data.project.map((proj, index) => (
                            <div
                                key={proj?._id || index}
                                className="border-l-[3px] pl-3"
                                style={{ borderColor: accentColor }}
                            >
                                <h3 className="font-bold text-[13px] text-gray-800">
                                    {proj.name}
                                </h3>

                                {proj.type && (
                                    <p className="text-[12px] font-medium text-gray-600 mt-0.5">
                                        {proj.type}
                                    </p>
                                )}

                                {proj.description && (
                                    <p className="text-[13px] text-gray-700 leading-[1.4]">
                                        {proj.description}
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
                    <SectionHeading accentColor={accentColor}>
                        EDUCATION
                    </SectionHeading>

                    <div className="space-y-2.5">
                        {data.education.map((edu, index) => (
                            <div
                                key={edu?._id || index}
                                className="flex justify-between items-start gap-3"
                            >
                                <div>
                                    <h3 className="font-bold text-[13px] text-gray-900">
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

                                <div className="text-[12px] text-gray-600 shrink-0">
                                    {formatDate(edu.graduation_date)}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        CERTIFICATIONS
                    </SectionHeading>

                    <div className="space-y-1.5">
                        {certifications.map((item, index) => (
                            <div
                                key={item?._id || index}
                                className="text-[13px] text-gray-700"
                            >
                                <span className="font-normal">
                                    {typeof item === "string"
                                        ? item
                                        : item?.name || item?.title || ""}
                                </span>

                                {typeof item === "object" && item && (
                                    <span className="text-[12px] text-gray-600">
                                        {[item.issuer, item.year].filter(Boolean).length > 0 &&
                                            ` — ${[item.issuer, item.year].filter(Boolean).join(" • ")}`}
                                    </span>
                                )}
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Languages */}
            {languageNames.length > 0 && (
                <section className="mb-2">
                    <SectionHeading accentColor={accentColor}>
                        LANGUAGES
                    </SectionHeading>

                    <p className="text-[13px] text-gray-700">
                        {languageNames.join(", ")}
                    </p>
                </section>
            )}
        </div>
    );
};

export default ClassicTemplate;
