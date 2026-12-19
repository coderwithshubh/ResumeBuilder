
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

    // Keep GitHub and Portfolio as separate fields.
    const github = personal.github || "";
    const portfolio = personal.portfolio || "";

    // Support old string-based and new category-based skills.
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

            if (
                skill &&
                typeof skill === "object" &&
                !Array.isArray(skill)
            ) {
                return {
                    id: index,
                    category:
                        typeof skill.category === "string"
                            ? skill.category
                            : "",
                    items: Array.isArray(skill.items)
                        ? skill.items.filter(
                            item => typeof item === "string"
                        )
                        : []
                };
            }

            return null;
        }).filter(skill => skill && skill.items.length > 0);
    };

    const skillGroups = renderSkillGroups();

    // Support both string and object certification entries.
    const certifications = Array.isArray(data.certifications)
        ? data.certifications.filter(item =>
            typeof item === "string" ||
            (item && typeof item === "object" && !Array.isArray(item))
        )
        : [];

    // Support both string and object language entries.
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

    return (
        <div className="w-full max-w-5xl mx-auto bg-white text-zinc-800">
            <div className="grid grid-cols-12">

                {/* Profile Image */}
                <div className="col-span-3 flex items-center justify-center p-4">
                    {profileImage && (
                        <img
                            src={profileImage}
                            alt="Profile"
                            className="w-24 h-24 object-cover rounded-full"
                        />
                    )}
                </div>

                {/* Name and Profession */}
                <div className="col-span-9 flex flex-col justify-center px-5 py-5">
                    <h1
                        className="text-3xl font-bold tracking-wide break-words"
                        style={{ color: accentColor }}
                    >
                        {personal.full_name || "Your Name"}
                    </h1>

                    <p className="uppercase text-zinc-600 font-medium text-sm tracking-widest mt-1">
                        {personal.profession || "Profession"}
                    </p>
                </div>

                {/* Left Sidebar */}
                <aside className="col-span-4 border-r border-zinc-400 px-5 py-5">

                    {/* Contact */}
                    <section className="mb-6">
                        <h2
                            className="text-sm font-semibold tracking-widest mb-3"
                            style={{ color: accentColor }}
                        >
                            CONTACT
                        </h2>

                        <div className="space-y-2 text-xs">

                            {personal.phone && (
                                <div className="flex items-start gap-2">
                                    <Phone size={14} className="shrink-0 mt-0.5" />
                                    <span className="break-all">
                                        {personal.phone}
                                    </span>
                                </div>
                            )}

                            {personal.email && (
                                <div className="flex items-start gap-2 min-w-0">
                                    <Mail size={14} className="shrink-0 mt-0.5" />
                                    <span className="break-all min-w-0">
                                        {personal.email}
                                    </span>
                                </div>
                            )}

                            {personal.location && (
                                <div className="flex items-start gap-2">
                                    <MapPin size={14} className="shrink-0 mt-0.5" />
                                    <span className="break-words">
                                        {personal.location}
                                    </span>
                                </div>
                            )}

                            {personal.linkedin && (
                                <div className="flex items-start gap-2 min-w-0">
                                    <FaLinkedin size={14} className="shrink-0 mt-0.5" />
                                    <a
                                        data-pdf-link="linkedin"
                                        href={getUrl(personal.linkedin)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="break-all hover:underline"
                                    >
                                        {personal.linkedin}
                                    </a>
                                </div>
                            )}

                            {github && (
                                <div className="flex items-start gap-2 min-w-0">
                                    <FaGithub size={14} className="shrink-0 mt-0.5" />
                                    <a
                                        data-pdf-link="github"
                                        href={getUrl(github)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="break-all hover:underline"
                                    >
                                        {github}
                                    </a>
                                </div>
                            )}

                            {portfolio && (
                                <div className="flex items-start gap-2 min-w-0">
                                    <Globe size={14} className="shrink-0 mt-0.5" />
                                    <a
                                        data-pdf-link="portfolio"
                                        href={getUrl(portfolio)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="break-all hover:underline"
                                    >
                                        {portfolio}
                                    </a>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Education */}
                    {data.education?.length > 0 && (
                        <section className="mb-6">
                            <h2
                                className="text-sm font-semibold tracking-widest mb-3"
                                style={{ color: accentColor }}
                            >
                                EDUCATION
                            </h2>

                            <div className="space-y-3 text-xs">
                                {data.education.map((edu, index) => (
                                    <div key={edu?._id || index}>
                                        <p className="font-semibold uppercase">
                                            {edu.degree}
                                        </p>

                                        {edu.field && <p>{edu.field}</p>}

                                        <p className="text-zinc-600">
                                            {edu.institution}
                                        </p>

                                        <p className="text-zinc-500">
                                            {formatDate(edu.graduation_date)}
                                        </p>

                                        {getEducationResult(edu) && (
                                            <p className="text-zinc-500">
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
                        <section className="mb-6">
                            <h2
                                className="text-sm font-semibold tracking-widest mb-3"
                                style={{ color: accentColor }}
                            >
                                CERTIFICATIONS
                            </h2>

                            <div className="space-y-2 text-xs text-zinc-700">
                                {certifications.map((item, index) => (
                                    <div key={item?._id || index}>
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
                                                <p className="text-zinc-500">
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
                        <section className="mb-6">
                            <h2
                                className="text-sm font-semibold tracking-widest mb-3"
                                style={{ color: accentColor }}
                            >
                                LANGUAGES
                            </h2>

                            <div className="space-y-1 text-xs text-zinc-700">
                                {languageNames.map((language, index) => (
                                    <p key={index}>{language}</p>
                                ))}
                            </div>
                        </section>
                    )}
                </aside>

                {/* Main Content */}
                <main className="col-span-8 px-6 py-5">

                    {/* Summary */}
                    {data.professional_summary && (
                        <section className="mb-6">
                            <h2
                                className="text-sm font-semibold tracking-widest mb-3"
                                style={{ color: accentColor }}
                            >
                                SUMMARY
                            </h2>

                            <p className="text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
                                {data.professional_summary}
                            </p>
                        </section>
                    )}

                    {/* Experience */}
                    {data.experience?.length > 0 && (
                        <section className="mb-6">
                            <h2
                                className="text-sm font-semibold tracking-widest mb-3"
                                style={{ color: accentColor }}
                            >
                                EXPERIENCE
                            </h2>

                            <div className="space-y-4">
                                {data.experience.map((exp, index) => (
                                    <div key={exp?._id || index}>
                                        <div className="flex justify-between items-start gap-2">
                                            <div>
                                                <h3 className="text-sm font-semibold">
                                                    {exp.position}
                                                </h3>

                                                <p className="text-xs text-zinc-700">
                                                    {exp.company}
                                                </p>
                                            </div>

                                            <span className="text-xs text-zinc-500 whitespace-nowrap">
                                                {formatDate(exp.start_date)} -{" "}
                                                {exp.is_current
                                                    ? "Present"
                                                    : formatDate(exp.end_date)}
                                            </span>
                                        </div>

                                        {exp.description && (
                                            <p className="text-xs text-zinc-700 leading-relaxed mt-2 whitespace-pre-line">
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
                        <section className="mb-6">
                            <h2
                                className="text-sm font-semibold tracking-widest mb-3"
                                style={{ color: accentColor }}
                            >
                                PROJECTS
                            </h2>

                            <div className="space-y-4">
                                {data.project.map((project, index) => (
                                    <div key={project?._id || index}>
                                        <h3 className="text-sm font-semibold">
                                            {project.name}
                                        </h3>

                                        {project.type && (
                                            <p className="text-xs font-medium text-zinc-600">
                                                {project.type}
                                            </p>
                                        )}

                                        {project.description && (
                                            <p className="text-xs text-zinc-700 leading-relaxed mt-1">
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
                        <section className="mb-6">
                            <h2
                                className="text-sm font-semibold tracking-widest mb-3"
                                style={{ color: accentColor }}
                            >
                                SKILLS
                            </h2>

                            <div className="space-y-2 text-xs">
                                {skillGroups.map(skill => (
                                    <div key={skill.id}>
                                        {skill.category && (
                                            <p className="font-semibold">
                                                {skill.category}
                                            </p>
                                        )}

                                        <p className="text-zinc-700">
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
