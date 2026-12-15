
import {
    MapPin,
    Phone,
    Mail,
    Globe
} from "lucide-react";

import { FaGithub, FaLinkedin } from "react-icons/fa";

// Formats academic results and supports old GPA-only resumes.
const getEducationResultText = (education = {}) => {
    const labels = {
        percentage: "Percentage",
        cgpa: "CGPA",
        sgpa: "SGPA",
        gpa: "GPA",
        grade: "Grade",
        marks: "Marks"
    };

    const resultType = education.resultType;
    const result = education.result ?? "";

    if (resultType === "none") return "";

    if (resultType && labels[resultType] && String(result).trim()) {
        const suffix = resultType === "percentage" ? "%" : "";
        return `${labels[resultType]}: ${result}${suffix}`;
    }

    // Backward compatibility for old resumes.
    if (education.gpa) return `GPA: ${education.gpa}`;

    return "";
};

/* ----------------------------------
   Helper Functions
---------------------------------- */

const formatDate = (dateValue) => {
    if (!dateValue) return "";

    if (/^\d{4}-\d{2}$/.test(dateValue)) {
        const [year, month] = dateValue.split("-");

        return new Date(Number(year), Number(month) - 1)
            .toLocaleDateString("en-US", {
                month: "short",
                year: "numeric"
            });
    }

    return dateValue;
};

const getProjectTechnologies = (project) => {
    const technologies =
        project?.technologies ||
        project?.tech_stack ||
        project?.type;

    return Array.isArray(technologies)
        ? technologies.join(", ")
        : technologies || "";
};

const getSkillText = (skill) => {
    if (typeof skill === "string") {
        return skill;
    }

    if (skill && typeof skill === "object") {
        const values = skill.items || skill.skills || [];

        if (Array.isArray(values)) {
            return values.join(", ");
        }

        return values || skill.text || "";
    }

    return "";
};

const getSkillCategory = (skill) => {
    if (skill && typeof skill === "object") {
        return skill.category || skill.name || skill.title || "";
    }

    if (typeof skill === "string") {
        const separatorIndex = skill.indexOf(":");

        if (separatorIndex > 0) {
            return skill
                .slice(0, separatorIndex)
                .replace(/[-\s]+$/, "")
                .trim();
        }
    }

    return "";
};

const getProfileLink = (value) => {
    if (typeof value !== "string" || !value.trim()) return "";

    const url = value.trim();

    return /^https?:\/\//i.test(url)
        ? url
        : `https://${url}`;
};

const getProfileLabel = (value) => {
    if (typeof value !== "string") return "";

    return value.trim().replace(/^https?:\/\//i, "");
};

/* ----------------------------------
   Section Heading
---------------------------------- */

const SectionHeading = ({ children, accentColor }) => (
    <h2
        className="text-[13px] font-bold uppercase tracking-[1px] pb-1 mb-2 border-b"
        style={{
            color: accentColor || "#1F3A5F",
            borderColor: accentColor || "#1F3A5F"
        }}
    >
        {children}
    </h2>
);

/* ----------------------------------
   Professional ATS Template
---------------------------------- */

const ProfessionalATSTemplate = ({
    data = {},
    accentColor = "#1F3A5F"
}) => {
    const personal = data.personal_info || {};

    const githubUrl = personal.github || personal.website || "";

    const skills = Array.isArray(data.skills)
        ? data.skills
        : [];

    const experience = Array.isArray(data.experience)
        ? data.experience
        : [];

    const projects = Array.isArray(data.project)
        ? data.project
        : [];

    const education = Array.isArray(data.education)
        ? data.education
        : [];

    const certifications = Array.isArray(data.certifications)
        ? data.certifications
        : [];

    const languages = Array.isArray(data.languages)
        ? data.languages
        : [];

    const formatExperienceDate = (item) => {
        const start = formatDate(item?.start_date);

        const end = item?.is_current
            ? "Present"
            : formatDate(item?.end_date);

        return [start, end]
            .filter(Boolean)
            .join(" – ");
    };

    return (
        <main
            className="professional-ats mx-auto w-full max-w-4xl bg-white px-9 py-7 text-[12px] leading-[1.4] text-gray-900"
            style={{
                fontFamily: "Arial, Helvetica, sans-serif"
            }}
        >

            {/* HEADER */}
            <header className="text-center mb-5">

                <h1
                    className="text-[25px] font-bold tracking-wide"
                    style={{ color: accentColor || "#1F3A5F" }}
                >
                    {personal.full_name || "Your Name"}
                </h1>

                {(personal.profession || personal.job_title) && (
                    <p className="mt-1 text-[14px] font-semibold tracking-wide text-gray-700">
                        {personal.profession || personal.job_title}
                    </p>
                )}

                {/* CONTACT INFORMATION */}
                <div className="mt-3 flex flex-wrap items-center justify-center text-[11px] text-gray-700">

                    {personal.location && (
                        <div className="flex items-center gap-1.5 px-2 py-1 border-r border-gray-300">
                            <MapPin
                                size={12}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{personal.location}</span>
                        </div>
                    )}

                    {personal.phone && (
                        <div className="flex items-center gap-1.5 px-2 py-1 border-r border-gray-300">
                            <Phone
                                size={12}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{personal.phone}</span>
                        </div>
                    )}

                    {personal.email && (
                        <div className="flex items-center gap-1.5 px-2 py-1 border-r border-gray-300">
                            <Mail
                                size={12}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{personal.email}</span>
                        </div>
                    )}

                    {personal.linkedin && (
                        <a
                            href={getProfileLink(personal.linkedin)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 px-2 py-1 border-r border-gray-300 hover:underline break-all"
                        >
                            <FaLinkedin
                                size={12}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />

                            <span>
                                {getProfileLabel(personal.linkedin)}
                            </span>
                        </a>
                    )}

                    {githubUrl && (
                        <a
                            href={getProfileLink(githubUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className={`flex items-center gap-1.5 px-2 py-1 hover:underline break-all ${
                                personal.portfolio
                                    ? "border-r border-gray-300"
                                    : ""
                            }`}
                        >
                            <FaGithub
                                size={12}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />

                            <span>
                                {getProfileLabel(githubUrl)}
                            </span>
                        </a>
                    )}

                    {personal.portfolio && (
                        <a
                            href={getProfileLink(personal.portfolio)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1.5 px-2 py-1 hover:underline break-all"
                        >
                            <Globe
                                size={12}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />

                            <span>
                                {getProfileLabel(personal.portfolio)}
                            </span>
                        </a>
                    )}

                </div>
            </header>

            {/* PROFESSIONAL SUMMARY */}
            {data.professional_summary && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        Professional Summary
                    </SectionHeading>

                    <p className="text-justify whitespace-pre-line">
                        {data.professional_summary}
                    </p>
                </section>
            )}

            {/* TECHNICAL SKILLS */}
            {skills.length > 0 && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        Technical Skills
                    </SectionHeading>

                    <div className="space-y-1">
                        {skills.map((skill, index) => {
                            const category = getSkillCategory(skill);
                            let skillText = getSkillText(skill);

                            if (
                                typeof skill === "string" &&
                                category &&
                                skill.includes(":")
                            ) {
                                skillText = skill
                                    .slice(skill.indexOf(":") + 1)
                                    .replace(/^[-\s]+/, "")
                                    .trim();
                            }

                            if (!skillText) return null;

                            return (
                                <p key={skill?.id || index}>
                                    {category && (
                                        <strong className="font-bold">
                                            {category}:
                                        </strong>
                                    )}

                                    {" "}{skillText}
                                </p>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* WORK EXPERIENCE */}
            {experience.length > 0 && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        Work Experience
                    </SectionHeading>

                    <div className="space-y-3">
                        {experience.map((item, index) => (
                            <article key={item._id || index}>
                                <div className="flex justify-between items-start gap-3">
                                    <div className="min-w-0">
                                        <h3 className="font-bold text-[12px]">
                                            {item.position}
                                        </h3>

                                        <p className="font-medium">
                                            {item.company}
                                        </p>
                                    </div>

                                    <span className="shrink-0 text-right text-[11px] text-gray-700">
                                        {formatExperienceDate(item)}
                                    </span>
                                </div>

                                {item.description && (
                                    <div className="mt-1 whitespace-pre-line">
                                        {item.description}
                                    </div>
                                )}
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {/* PROJECTS */}
            {projects.length > 0 && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        Projects
                    </SectionHeading>

                    <div className="space-y-3">
                        {projects.map((project, index) => (
                            <article key={project._id || index}>
                                <h3 className="font-bold">
                                    {project.name}
                                </h3>

                                {getProjectTechnologies(project) && (
                                    <p className="text-gray-700">
                                        <strong>Technologies:</strong>{" "}
                                        {getProjectTechnologies(project)}
                                    </p>
                                )}

                                {project.description && (
                                    <p className="mt-1 whitespace-pre-line">
                                        {project.description}
                                    </p>
                                )}
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {/* EDUCATION */}
            {education.length > 0 && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        Education
                    </SectionHeading>

                    <div className="space-y-3">
                        {education.map((item, index) => (
                            <article key={item._id || index}>
                                <div className="flex justify-between items-start gap-3">
                                    <div>
                                        <h3 className="font-bold">
                                            {item.degree}
                                            {item.field && ` in ${item.field}`}
                                        </h3>

                                        <p>{item.institution}</p>

                                        {getEducationResultText(item) && (
                                            <p>
                                                {getEducationResultText(item)}
                                            </p>
                                        )}
                                    </div>

                                    <span className="shrink-0 text-[11px] text-gray-700">
                                        {formatDate(item.graduation_date)}
                                    </span>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>
            )}

            {/* CERTIFICATIONS */}
            {certifications.length > 0 && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        Certifications
                    </SectionHeading>

                    <div className="space-y-2">
                        {certifications.map((item, index) => {
                            const name =
                                typeof item === "string"
                                    ? item
                                    : item?.name || item?.title || "";

                            const issuer =
                                typeof item === "object" && item
                                    ? item.issuer || ""
                                    : "";

                            const year =
                                typeof item === "object" && item
                                    ? item.year || ""
                                    : "";

                            return (
                                <p key={item?._id || index}>
                                    <span
                                        className="font-normal"
                                        style={{ fontWeight: 400 }}
                                    >
                                        {name}
                                    </span>

                                    {(issuer || year) && (
                                        <span>
                                            {" — "}
                                            {[issuer, year]
                                                .filter(Boolean)
                                                .join(", ")}
                                        </span>
                                    )}
                                </p>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* LANGUAGES */}
            {languages.length > 0 && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        Languages
                    </SectionHeading>

                    <p>
                        {languages
                            .map(item =>
                                typeof item === "string"
                                    ? item
                                    : item?.name || item?.language || ""
                            )
                            .filter(Boolean)
                            .join(", ")}
                    </p>
                </section>
            )}

        </main>
    );
};

export default ProfessionalATSTemplate;
