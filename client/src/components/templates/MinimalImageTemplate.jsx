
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

const MinimalImageTemplate = ({ data = {}, accentColor }) => {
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

        return /^https?:\/\//i.test(url)
            ? url
            : `https://${url}`;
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
                    category:
                        typeof skill.category === "string"
                            ? skill.category
                            : "",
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

    const profileImage =
        typeof personal.image === "string"
            ? personal.image
            : "";

    const headingClass =
        "text-[14px] font-bold tracking-[1px] mb-3";

    const sidebarTextClass =
        "text-[13px] text-zinc-700 leading-[1.4]";

    const mainTextClass =
        "text-[13px] text-zinc-700 leading-[1.45]";

    return (
        <div
            className="minimal-image-template w-full max-w-5xl mx-auto bg-white text-zinc-800"
            style={{
                fontFamily: "Arial, Helvetica, sans-serif",
                fontSize: "13px",
                lineHeight: 1.4,
                boxSizing: "border-box"
            }}
        >
            <div className="grid grid-cols-12">

                {/* Profile Image */}
                <div className="col-span-3 flex items-center justify-center p-3">
                    {profileImage && (
                        <img
                            src={profileImage}
                            alt="Profile"
                            className="w-24 h-24 object-cover rounded-full"
                        />
                    )}
                </div>

                {/* Name and Profession */}
                <div className="col-span-9 flex flex-col justify-center px-5 py-4">
                    <h1 className="text-[26px] font-bold text-zinc-800 tracking-wide break-words">
                        {personal.full_name || "Your Name"}
                    </h1>

                    {personal.profession && (
                        <p className="uppercase text-zinc-600 font-medium text-[14px] tracking-widest mt-1">
                            {personal.profession}
                        </p>
                    )}
                </div>

                {/* Left Sidebar */}
                <aside className="col-span-4 border-r border-zinc-300 px-5 py-5">

                    {/* Contact */}
                    <section className="mb-5">
                        <h2
                            className={headingClass}
                            style={{ color: accentColor }}
                        >
                            CONTACT
                        </h2>

                        <div className="space-y-2">
                            {personal.phone && (
                                <div className="flex items-start gap-2">
                                    <Phone size={15} className="shrink-0 mt-0.5" />
                                    <span className={sidebarTextClass}>
                                        {personal.phone}
                                    </span>
                                </div>
                            )}

                            {personal.email && (
                                <div className="flex items-start gap-2 min-w-0">
                                    <Mail size={15} className="shrink-0 mt-0.5" />
                                    <span className={`${sidebarTextClass} break-all min-w-0`}>
                                        {personal.email}
                                    </span>
                                </div>
                            )}

                            {personal.location && (
                                <div className="flex items-start gap-2">
                                    <MapPin size={15} className="shrink-0 mt-0.5" />
                                    <span className={sidebarTextClass}>
                                        {personal.location}
                                    </span>
                                </div>
                            )}

                            {personal.linkedin && (
                                <div className="flex items-start gap-2 min-w-0">
                                    <FaLinkedin size={15} className="shrink-0 mt-0.5" />
                                    <a
                                        href={getUrl(personal.linkedin)}
                                        data-pdf-link="linkedin"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`${sidebarTextClass} break-all hover:underline`}
                                    >
                                        {personal.linkedin}
                                    </a>
                                </div>
                            )}

                            {github && (
                                <div className="flex items-start gap-2 min-w-0">
                                    <FaGithub size={15} className="shrink-0 mt-0.5" />
                                    <a
                                        href={getUrl(github)}
                                        data-pdf-link="github"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`${sidebarTextClass} break-all hover:underline`}
                                    >
                                        {github}
                                    </a>
                                </div>
                            )}

                            {portfolio && (
                                <div className="flex items-start gap-2 min-w-0">
                                    <Globe size={15} className="shrink-0 mt-0.5" />
                                    <a
                                        href={getUrl(portfolio)}
                                        data-pdf-link="portfolio"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`${sidebarTextClass} break-all hover:underline`}
                                    >
                                        {portfolio}
                                    </a>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Education */}
                    {data.education?.length > 0 && (
                        <section className="mb-5">
                            <h2
                                className={headingClass}
                                style={{ color: accentColor }}
                            >
                                EDUCATION
                            </h2>

                            <div className="space-y-3">
                                {data.education.map((edu, index) => (
                                    <div key={edu?._id || index}>
                                        <p className="font-bold text-[13px] uppercase">
                                            {edu.degree}
                                        </p>

                                        {edu.field && (
                                            <p className={sidebarTextClass}>
                                                {edu.field}
                                            </p>
                                        )}

                                        <p className={sidebarTextClass}>
                                            {edu.institution}
                                        </p>

                                        <p className="text-[12px] text-zinc-500">
                                            {formatDate(edu.graduation_date)}
                                        </p>

                                        {getEducationResult(edu) && (
                                            <p className="text-[12px] text-zinc-500">
                                                {getEducationResult(edu)}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Certifications */}
                    {certifications.length > 0 && (
                        <section className="mb-5">
                            <h2
                                className={headingClass}
                                style={{ color: accentColor }}
                            >
                                CERTIFICATIONS
                            </h2>

                            <div className="space-y-2">
                                {certifications.map((item, index) => (
                                    <div key={item?._id || index}>
                                        <p className={sidebarTextClass}>
                                            {typeof item === "string"
                                                ? item
                                                : item?.name || item?.title || ""}
                                        </p>

                                        {typeof item === "object" && item &&
                                            [item.issuer, item.year].filter(Boolean).length > 0 && (
                                                <p className="text-[12px] text-zinc-500">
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
                        <section className="mb-5">
                            <h2
                                className={headingClass}
                                style={{ color: accentColor }}
                            >
                                LANGUAGES
                            </h2>

                            <div className="space-y-1">
                                {languageNames.map((language, index) => (
                                    <p key={index} className={sidebarTextClass}>
                                        {language}
                                    </p>
                                ))}
                            </div>
                        </section>
                    )}
                </aside>

                {/* Main Content */}
                <main className="col-span-8 px-6 py-5">

                    {/* Summary */}
                    {data.professional_summary && (
                        <section className="mb-5">
                            <h2
                                className={headingClass}
                                style={{ color: accentColor }}
                            >
                                SUMMARY
                            </h2>

                            <p className={mainTextClass}>
                                {data.professional_summary}
                            </p>
                        </section>
                    )}

                    {/* Experience */}
                    {data.experience?.length > 0 && (
                        <section className="mb-5">
                            <h2
                                className={headingClass}
                                style={{ color: accentColor }}
                            >
                                EXPERIENCE
                            </h2>

                            <div className="space-y-4">
                                {data.experience.map((exp, index) => (
                                    <div key={exp?._id || index}>
                                        <div className="flex justify-between items-start gap-2">
                                            <div className="min-w-0">
                                                <h3 className="text-[14px] font-bold">
                                                    {exp.position}
                                                </h3>

                                                <p className="text-[13px] text-zinc-700">
                                                    {exp.company}
                                                </p>
                                            </div>

                                            <span className="text-[12px] text-zinc-500 whitespace-nowrap shrink-0">
                                                {formatDate(exp.start_date)} -{" "}
                                                {exp.is_current
                                                    ? "Present"
                                                    : formatDate(exp.end_date)}
                                            </span>
                                        </div>

                                        {exp.description && (
                                            <p className={`${mainTextClass} mt-2 whitespace-pre-line`}>
                                                {exp.description}
                                            </p>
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
                                className={headingClass}
                                style={{ color: accentColor }}
                            >
                                PROJECTS
                            </h2>

                            <div className="space-y-4">
                                {data.project.map((project, index) => (
                                    <div key={project?._id || index}>
                                        <h3 className="text-[14px] font-bold">
                                            {project.name}
                                        </h3>

                                        {project.type && (
                                            <p className="text-[12px] font-medium text-zinc-600">
                                                {project.type}
                                            </p>
                                        )}

                                        {project.description && (
                                            <p className={`${mainTextClass} mt-1`}>
                                                {project.description}
                                            </p>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}

                    {/* Skills */}
                    {skillGroups.length > 0 && (
                        <section className="mb-5">
                            <h2
                                className={headingClass}
                                style={{ color: accentColor }}
                            >
                                SKILLS
                            </h2>

                            <div className="space-y-2">
                                {skillGroups.map(skill => (
                                    <div key={skill.id}>
                                        {skill.category && (
                                            <p className="font-bold text-[13px]">
                                                {skill.category}
                                            </p>
                                        )}

                                        <p className={mainTextClass}>
                                            {skill.items.join(", ")}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </section>
                    )}
                </main>
            </div>
        </div>
    );
};

export default MinimalImageTemplate;
