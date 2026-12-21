import {
    MapPin,
    Phone,
    Mail,
    Globe
} from "lucide-react";

import { FaGithub, FaLinkedin } from "react-icons/fa";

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

/* ----------------------------------
   Education Result Helper
---------------------------------- */

const getEducationResult = (item) => {
    const resultType =
        item?.resultType || (item?.gpa ? "gpa" : "");

    const result = item?.result ?? item?.gpa ?? "";

    if (
        result === "" ||
        result === null ||
        result === undefined ||
        !resultType ||
        resultType === "none"
    ) {
        return "";
    }

    const labels = {
        percentage: "Percentage",
        cgpa: "CGPA",
        sgpa: "SGPA",
        gpa: "GPA",
        grade: "Grade",
        marks: "Marks"
    };

    const label = labels[resultType] || "Result";

    const value =
        resultType === "percentage" &&
        !String(result).includes("%")
            ? `${result}%`
            : result;

    return `${label}: ${value}`;
};

/* ----------------------------------
   Project Technologies
---------------------------------- */

const getProjectTechnologies = (project) => {
    const technologies =
        project?.technologies ||
        project?.tech_stack ||
        project?.type;

    return Array.isArray(technologies)
        ? technologies.join(", ")
        : technologies || "";
};

/* ----------------------------------
   Skills Helpers
---------------------------------- */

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

/* ----------------------------------
   URL Helper
---------------------------------- */

const getProfileLink = (value) => {
    if (typeof value !== "string" || !value.trim()) {
        return "";
    }

    const rawUrl = value.trim();

    const normalizedUrl = /^https?:\/\//i.test(rawUrl)
        ? rawUrl
        : `https://${rawUrl}`;

    try {
        const parsedUrl = new URL(normalizedUrl);

        if (!["http:", "https:"].includes(parsedUrl.protocol)) {
            return "";
        }

        return parsedUrl.href;
    } catch {
        return "";
    }
};

const getProfileLabel = (value) => {
    if (typeof value !== "string") return "";

    return value
        .trim()
        .replace(/^https?:\/\//i, "")
        .replace(/\/$/, "");
};

/* ----------------------------------
   Clickable Profile Link
---------------------------------- */

const ProfileLink = ({
    value,
    type,
    children,
    border = false
}) => {
    const href = getProfileLink(value);

    if (!href) return null;

    return (
        <a
            href={href}
            data-pdf-link={type}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${type} profile`}
            className={`flex items-center gap-1.5 px-2 py-1 break-all hover:underline ${
                border ? "border-r border-gray-300" : ""
            }`}
            style={{
                color: "inherit",
                textDecoration: "none"
            }}
        >
            {children}

            <span>
                {getProfileLabel(value)}
            </span>
        </a>
    );
};

/* ----------------------------------
   Section Heading
---------------------------------- */

const SectionHeading = ({ children, accentColor }) => (
    <h2
        className="text-[14px] font-bold uppercase tracking-[0.8px] pb-1.5 mb-2.5 border-b"
        style={{
            color: accentColor || "#20AD9F",
            borderColor: accentColor || "#20AD9F"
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
    accentColor = "#20AD9F"
}) => {
    const personal = data.personal_info || {};

    const githubUrl = personal.github || "";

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

    const readableATSStyle = {
        fontFamily: "Arial, Helvetica, sans-serif",
        fontSize: "13px",
        lineHeight: 1.4,
        color: "#292929",
        boxSizing: "border-box"
    };

    return (
        <main
            className="professional-ats mx-auto w-full max-w-4xl bg-white px-7 py-6 text-gray-900"
            style={readableATSStyle}
        >
            {/* HEADER */}
            <header className="text-center mb-5">

                <h1
                    className="text-[26px] font-bold tracking-wide"
                    style={{
                        color: accentColor || "#20AD9F"
                    }}
                >
                    {personal.full_name || "Your Name"}
                </h1>

                {(personal.profession || personal.job_title) && (
                    <p className="mt-1 text-[15px] font-semibold tracking-wide text-gray-700">
                        {personal.profession || personal.job_title}
                    </p>
                )}

                {/* CONTACT INFORMATION */}
                <div className="mt-3 flex flex-wrap items-center justify-center text-[12px] text-gray-700">

                    {/* Location */}
                    {personal.location && (
                        <div className="flex items-center gap-1.5 px-2 py-1 border-r border-gray-300">
                            <MapPin
                                size={13}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{personal.location}</span>
                        </div>
                    )}

                    {/* Phone */}
                    {personal.phone && (
                        <div className="flex items-center gap-1.5 px-2 py-1 border-r border-gray-300">
                            <Phone
                                size={13}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{personal.phone}</span>
                        </div>
                    )}

                    {/* Email */}
                    {personal.email && (
                        <div className="flex items-center gap-1.5 px-2 py-1 border-r border-gray-300">
                            <Mail
                                size={13}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />
                            <span>{personal.email}</span>
                        </div>
                    )}

                    {/* LinkedIn */}
                    {personal.linkedin && (
                        <ProfileLink
                            value={personal.linkedin}
                            type="linkedin"
                            border={Boolean(githubUrl || personal.portfolio)}
                        >
                            <FaLinkedin
                                size={13}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />
                        </ProfileLink>
                    )}

                    {/* GitHub */}
                    {githubUrl && (
                        <ProfileLink
                            value={githubUrl}
                            type="github"
                            border={Boolean(personal.portfolio)}
                        >
                            <FaGithub
                                size={13}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />
                        </ProfileLink>
                    )}

                    {/* Portfolio */}
                    {personal.portfolio && (
                        <ProfileLink
                            value={personal.portfolio}
                            type="portfolio"
                        >
                            <Globe
                                size={13}
                                className="shrink-0"
                                style={{ color: accentColor }}
                            />
                        </ProfileLink>
                    )}

                </div>
            </header>

            {/* PROFESSIONAL SUMMARY */}
            {data.professional_summary && (
                <section className="mb-4">
                    <SectionHeading accentColor={accentColor}>
                        Professional Summary
                    </SectionHeading>

                    <p className="text-[13px] leading-[1.45] text-justify whitespace-pre-line">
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

                    <div className="space-y-1.5">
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
                                <p
                                    key={skill?.id || index}
                                    className="text-[13px] leading-[1.4]"
                                >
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
                                        <h3 className="font-bold text-[13px]">
                                            {item.position}
                                        </h3>

                                        <p className="font-medium text-[13px]">
                                            {item.company}
                                        </p>
                                    </div>

                                    <span className="shrink-0 text-right text-[12px] text-gray-700">
                                        {formatExperienceDate(item)}
                                    </span>

                                </div>

                                {item.description && (
                                    <div className="mt-1 text-[13px] leading-[1.45] whitespace-pre-line">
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
                                <h3 className="font-bold text-[13px]">
                                    {project.name}
                                </h3>

                                {getProjectTechnologies(project) && (
                                    <p className="text-[12px] text-gray-700 mt-0.5">
                                        <strong>Technologies:</strong>{" "}
                                        {getProjectTechnologies(project)}
                                    </p>
                                )}

                                {project.description && (
                                    <p className="mt-1 text-[13px] leading-[1.45] whitespace-pre-line">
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

                                    <div className="min-w-0">
                                        <h3 className="font-bold text-[13px]">
                                            {item.degree}
                                            {item.field && ` in ${item.field}`}
                                        </h3>

                                        <p className="text-[13px]">
                                            {item.institution}
                                        </p>

                                        {getEducationResult(item) && (
                                            <p className="text-[12px] text-gray-700">
                                                {getEducationResult(item)}
                                            </p>
                                        )}
                                    </div>

                                    <span className="shrink-0 text-[12px] text-gray-700">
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

                    <div className="space-y-1">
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
                                <div
                                    key={item?._id || index}
                                    className="flex items-start gap-2 text-[13px] leading-[1.4]"
                                >
                                    <span className="shrink-0">•</span>

                                    <p>
                                        {name}

                                        {(issuer || year) && (
                                            <span>
                                                {" — "}
                                                {[issuer, year]
                                                    .filter(Boolean)
                                                    .join(", ")}
                                            </span>
                                        )}
                                    </p>
                                </div>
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

                    <p className="text-[13px] leading-[1.4]">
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