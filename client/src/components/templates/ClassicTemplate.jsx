
import { Mail, Phone, MapPin, Globe } from "lucide-react";
import { FaLinkedin, FaGithub } from "react-icons/fa";

// Section heading with horizontal line below each heading
const SectionHeading = ({ children, accentColor }) => (
    <h2
        className="text-xl font-semibold mb-4 pb-2 border-b"
        style={{
            color: accentColor,
            borderColor: accentColor
        }}
    >
        {children}
    </h2>
);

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
        <div className="max-w-4xl mx-auto p-8 bg-white text-gray-800 leading-relaxed">

            {/* Header - No horizontal line */}
            <header className="text-center mb-8">
                <h1
                    className="text-3xl font-bold mb-2"
                    style={{ color: accentColor }}
                >
                    {personal.full_name || "Your Name"}
                </h1>

                {personal.profession && (
                    <p className="font-semibold mb-3">
                        {personal.profession}
                    </p>
                )}

                {/* Contact Details and Profile Links */}
                <div
                    className="flex flex-wrap justify-center gap-4 text-sm"
                    style={{ color: accentColor }}
                >
                    {personal.email && (
                        <div className="flex items-center gap-1">
                            <Mail className="size-4" />
                            <span>{personal.email}</span>
                        </div>
                    )}

                    {personal.phone && (
                        <div className="flex items-center gap-1">
                            <Phone className="size-4" />
                            <span>{personal.phone}</span>
                        </div>
                    )}

                    {personal.location && (
                        <div className="flex items-center gap-1">
                            <MapPin className="size-4" />
                            <span>{personal.location}</span>
                        </div>
                    )}

                    {personal.linkedin && (
                        <a
                            data-pdf-link="linkedin"
                            href={getUrl(personal.linkedin)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 break-all hover:underline"
                        >
                            <FaLinkedin
                                className="size-4 shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{personal.linkedin}</span>
                        </a>
                    )}

                    {github && (
                        <a
                            data-pdf-link="github"
                            href={getUrl(github)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 break-all hover:underline"
                        >
                            <FaGithub
                                className="size-4 shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{github}</span>
                        </a>
                    )}

                    {portfolio && (
                        <a
                            data-pdf-link="portfolio"
                            href={getUrl(portfolio)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 break-all hover:underline"
                        >
                            <Globe
                                className="size-4 shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{portfolio}</span>
                        </a>
                    )}
                </div>
            </header>

            {/* Professional Summary */}
            {data.professional_summary && (
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        PROFESSIONAL SUMMARY
                    </SectionHeading>

                    <p className="text-gray-700 leading-relaxed">
                        {data.professional_summary}
                    </p>
                </section>
            )}

            {/* Technical Skills */}
            {skillGroups.length > 0 && (
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        TECHNICAL SKILLS
                    </SectionHeading>

                    <div className="space-y-3">
                        {skillGroups.map(skill => (
                            <div key={skill.id}>
                                {skill.category && (
                                    <h3 className="font-bold text-gray-900 mb-1">
                                        {skill.category}
                                    </h3>
                                )}

                                <p className="text-gray-700 leading-relaxed">
                                    {skill.items.join(", ")}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Work Experience */}
            {data.experience?.length > 0 && (
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        WORK EXPERIENCE
                    </SectionHeading>

                    <div className="space-y-4">
                        {data.experience.map((exp, index) => (
                            <div
                                key={exp?._id || index}
                                className="border-l-4 pl-4"
                                style={{ borderColor: accentColor }}
                            >
                                <div className="flex justify-between items-start mb-2">
                                    <div>
                                        <h3 className="font-semibold text-gray-900">
                                            {exp.position}
                                        </h3>

                                        <p className="text-gray-700 font-medium">
                                            {exp.company}
                                        </p>
                                    </div>

                                    <div className="text-right text-sm text-gray-600">
                                        <p>
                                            {formatDate(exp.start_date)} -{" "}
                                            {exp.is_current
                                                ? "Present"
                                                : formatDate(exp.end_date)}
                                        </p>
                                    </div>
                                </div>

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
                        PROJECTS
                    </SectionHeading>

                    <div className="space-y-3">
                        {data.project.map((proj, index) => (
                            <div
                                key={proj?._id || index}
                                className="border-l-4 pl-4"
                                style={{ borderColor: accentColor }}
                            >
                                <h3 className="font-semibold text-gray-800">
                                    {proj.name}
                                </h3>

                                {proj.type && (
                                    <p className="text-sm font-medium text-gray-600 mt-1">
                                        {proj.type}
                                    </p>
                                )}

                                {proj.description && (
                                    <p className="text-gray-600">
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
                        EDUCATION
                    </SectionHeading>

                    <div className="space-y-3">
                        {data.education.map((edu, index) => (
                            <div
                                key={edu?._id || index}
                                className="flex justify-between items-start"
                            >
                                <div>
                                    <h3 className="font-semibold text-gray-900">
                                        {edu.degree} {edu.field && `in ${edu.field}`}
                                    </h3>

                                    <p className="text-gray-700">
                                        {edu.institution}
                                    </p>

                                    {getEducationResult(edu) && (
                                        <p className="text-sm text-gray-600">
                                            {getEducationResult(edu)}
                                        </p>
                                    )}
                                </div>

                                <div className="text-sm text-gray-600">
                                    {formatDate(edu.graduation_date)}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Certifications */}
            {certifications.length > 0 && (
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        CERTIFICATIONS
                    </SectionHeading>

                    <div className="space-y-2">
                        {certifications.map((item, index) => (
                            <div
                                key={item?._id || index}
                                className="text-gray-700"
                            >
                                <span
                                    className="font-normal"
                                    style={{ fontWeight: 400 }}
                                >
                                    {typeof item === "string"
                                        ? item
                                        : item?.name || item?.title || ""}
                                </span>

                                {typeof item === "object" && item && (
                                    <span className="text-sm text-gray-600">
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
                <section className="mb-6">
                    <SectionHeading accentColor={accentColor}>
                        LANGUAGES
                    </SectionHeading>

                    <p className="text-gray-700">
                        {languageNames.join(", ")}
                    </p>
                </section>
            )}
        </div>
    );
};

export default ClassicTemplate;
