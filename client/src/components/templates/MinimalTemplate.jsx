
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

const SectionHeading = ({ children, accentColor }) => (
    <h2
        className="text-sm uppercase tracking-widest mb-3 font-medium pb-2 border-b"
        style={{
            color: accentColor,
            borderColor: accentColor
        }}
    >
        {children}
    </h2>
);

const MinimalTemplate = ({ data = {}, accentColor }) => {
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
        <div className="max-w-4xl mx-auto p-8 bg-white text-gray-900 font-light">

            {/* Header */}
            <header className="mb-6">
                <h1
                    className="text-4xl font-bold mb-3 tracking-wide"
                    style={{ color: accentColor }}
                >
                    {personal.full_name || "Your Name"}
                </h1>

                {personal.profession && (
                    <p className="font-medium mb-3">
                        {personal.profession}
                    </p>
                )}

                <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-gray-600">
                    {personal.email && (
                        <span className="flex items-center gap-2">
                            <Mail className="size-4 shrink-0" />
                            {personal.email}
                        </span>
                    )}

                    {personal.phone && (
                        <span className="flex items-center gap-2">
                            <Phone className="size-4 shrink-0" />
                            {personal.phone}
                        </span>
                    )}

                    {personal.location && (
                        <span className="flex items-center gap-2 min-w-0">
                            <MapPin className="size-4 shrink-0" />
                            {personal.location}
                        </span>
                    )}

                    {personal.linkedin && (
                        <a
                            href={getUrl(personal.linkedin)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 min-w-0 hover:underline"
                        >
                            <FaLinkedin className="size-4 shrink-0" />
                            <span className="break-all">
                                {personal.linkedin}
                            </span>
                        </a>
                    )}

                    {github && (
                        <a
                            href={getUrl(github)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 min-w-0 hover:underline"
                        >
                            <FaGithub className="size-4 shrink-0" />
                            <span className="break-all">{github}</span>
                        </a>
                    )}

                    {portfolio && (
                        <a
                            href={getUrl(portfolio)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 min-w-0 hover:underline"
                        >
                            <Globe className="size-4 shrink-0" />
                            <span className="break-all">{portfolio}</span>
                        </a>
                    )}
                </div>
            </header>

            {/* Summary */}
            {data.professional_summary && (
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        Summary
                    </SectionHeading>

                    <p className="text-gray-700 leading-relaxed">
                        {data.professional_summary}
                    </p>
                </section>
            )}

            {/* Experience */}
            {data.experience?.length > 0 && (
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        Experience
                    </SectionHeading>

                    <div className="space-y-4">
                        {data.experience.map((exp, index) => (
                            <div key={exp?._id || index}>
                                <div className="flex justify-between items-baseline mb-1">
                                    <h3 className="text-lg font-medium">
                                        {exp.position}
                                    </h3>

                                    <span className="text-sm text-gray-500">
                                        {formatDate(exp.start_date)} -{" "}
                                        {exp.is_current
                                            ? "Present"
                                            : formatDate(exp.end_date)}
                                    </span>
                                </div>

                                <p className="text-gray-600 mb-2">
                                    {exp.company}
                                </p>

                                {exp.description && (
                                    <div className="text-gray-700 leading-relaxed whitespace-pre-line">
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
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        Projects
                    </SectionHeading>

                    <div className="space-y-4">
                        {data.project.map((proj, index) => (
                            <div
                                key={proj?._id || index}
                                className="flex flex-col gap-2"
                            >
                                <h3 className="text-lg font-medium">
                                    {proj.name}
                                </h3>

                                {proj.type && (
                                    <p className="text-sm font-medium text-gray-600">
                                        {proj.type}
                                    </p>
                                )}

                                {proj.description && (
                                    <p className="text-gray-600 leading-relaxed">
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
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        Education
                    </SectionHeading>

                    <div className="space-y-4">
                        {data.education.map((edu, index) => (
                            <div
                                key={edu?._id || index}
                                className="flex justify-between items-baseline"
                            >
                                <div>
                                    <h3 className="font-medium">
                                        {edu.degree} {edu.field && `in ${edu.field}`}
                                    </h3>

                                    <p className="text-gray-600">
                                        {edu.institution}
                                    </p>

                                    {getEducationResult(edu) && (
                                        <p className="text-sm text-gray-500">
                                            {getEducationResult(edu)}
                                        </p>
                                    )}
                                </div>

                                <span className="text-sm text-gray-500">
                                    {formatDate(edu.graduation_date)}
                                </span>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Skills */}
            {skillGroups.length > 0 && (
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        Skills
                    </SectionHeading>

                    <div className="space-y-3 text-gray-700">
                        {skillGroups.map(skill => (
                            <div key={skill.id}>
                                {skill.category && (
                                    <h3 className="font-bold text-gray-900 mb-1">
                                        {skill.category}
                                    </h3>
                                )}

                                <p>{skill.items.join(", ")}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        Certifications
                    </SectionHeading>

                    <div className="space-y-2 text-gray-700">
                        {certifications.map((item, index) => (
                            <p key={item?._id || index}>
                                <span
                                    className="font-normal"
                                    style={{ fontWeight: 400 }}
                                >
                                    {typeof item === "string"
                                        ? item
                                        : item?.name || item?.title || ""}
                                </span>

                                {typeof item === "object" && item &&
                                    [item.issuer, item.year].filter(Boolean).length > 0 && (
                                        <span className="text-sm text-gray-500">
                                            {" — "}
                                            {[item.issuer, item.year]
                                                .filter(Boolean)
                                                .join(", ")}
                                        </span>
                                    )}
                            </p>
                        ))}
                    </div>
                </section>
            )}

            {/* Languages */}
            {languageNames.length > 0 && (
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        Languages
                    </SectionHeading>

                    <p className="text-gray-700">
                        {languageNames.join(", ")}
                    </p>
                </section>
            )}

        </div>
    );
};

export default MinimalTemplate;
