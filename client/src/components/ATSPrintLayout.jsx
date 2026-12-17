const asText = (value) => {
    if (value === null || value === undefined) {
        return "";
    }

    if (Array.isArray(value)) {
        return value.map(asText).filter(Boolean).join(", ");
    }

    if (typeof value === "object") {
        return String(
            value.name ||
            value.title ||
            value.text ||
            value.value ||
            ""
        ).trim();
    }

    return String(value).trim();
};

const formatDate = (value) => {
    if (!value) {
        return "";
    }

    const date = String(value);

    if (/^\d{4}-\d{2}$/.test(date)) {
        const [year, month] = date.split("-");

        return new Date(Number(year), Number(month) - 1)
            .toLocaleDateString("en-US", {
                month: "short",
                year: "numeric",
            });
    }

    return date;
};

const getSkill = (skill) => {
    if (typeof skill === "string") {
        const separator = skill.indexOf(":");

        return separator > 0
            ? {
                label: skill.slice(0, separator).trim(),
                value: skill.slice(separator + 1).trim(),
            }
            : {
                label: "",
                value: skill.trim(),
            };
    }

    return {
        label: asText(
            skill?.category ||
            skill?.name ||
            skill?.title
        ),

        value: asText(
            skill?.items ||
            skill?.skills ||
            skill?.value ||
            skill?.text
        ),
    };
};

const getContactHref = (value) => {
    const text = asText(value);

    if (!text) {
        return undefined;
    }

    if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
        return `mailto:${text}`;
    }

    if (/^\+?[\d\s().-]{7,}$/.test(text)) {
        return `tel:${text.replace(/[^\d+]/g, "")}`;
    }

    if (
        /^(https?:\/\/|www\.)/i.test(text) ||
        /\.[a-z]{2,}(\/|$)/i.test(text)
    ) {
        return /^https?:\/\//i.test(text)
            ? text
            : `https://${text}`;
    }

    return undefined;
};

const Section = ({ title, children }) => {
    if (!children) {
        return null;
    }

    return (
        <section className="ats-print-section">
            <h2>{title}</h2>
            {children}
        </section>
    );
};

const ATSPrintLayout = ({
    data = {},
    accentColor = "#1f2937",
}) => {
    const personal = data.personal_info || {};

    const contactDetails = [
        personal.email,
        personal.phone,
        personal.location,
        personal.linkedin,
        personal.github || personal.website,
        personal.portfolio,
    ]
        .map(asText)
        .filter(Boolean);

    const skills = (
        Array.isArray(data.skills) ? data.skills : []
    )
        .map(getSkill)
        .filter((skill) => skill.value);

    const experiences = Array.isArray(data.experience)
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

    const customSections = Array.isArray(data.customSections)
        ? data.customSections
        : [];

    return (
        <main
            id="resume-print-document"
            className="ats-print-document"
        >
            {/* PERSONAL INFORMATION */}

            <header className="ats-print-header">
                <h1 style={{ color: accentColor }}>
                    {asText(personal.full_name) || "Your Name"}
                </h1>

                {(personal.profession || personal.job_title) && (
                    <p className="ats-print-role">
                        {asText(
                            personal.profession || personal.job_title
                        )}
                    </p>
                )}

                <div className="ats-print-contact">
                    {contactDetails.map((item, index) => {
                        const href = getContactHref(item);

                        return href ? (
                            <a
                                key={`${item}-${index}`}
                                href={href}
                            >
                                {item}
                            </a>
                        ) : (
                            <span key={`${item}-${index}`}>
                                {item}
                            </span>
                        );
                    })}
                </div>
            </header>

            {/* PROFESSIONAL SUMMARY */}

            <Section title="PROFESSIONAL SUMMARY">
                {asText(data.professional_summary) && (
                    <p>{asText(data.professional_summary)}</p>
                )}
            </Section>

            {/* TECHNICAL SKILLS */}

            <Section title="TECHNICAL SKILLS">
                {skills.map((skill, index) => (
                    <p key={index}>
                        {skill.label && (
                            <strong>{skill.label}: </strong>
                        )}

                        {skill.value}
                    </p>
                ))}
            </Section>

            {/* WORK EXPERIENCE */}

            <Section title="WORK EXPERIENCE">
                {experiences.map((item, index) => {
                    const dates = [
                        formatDate(item.start_date),
                        item.is_current
                            ? "Present"
                            : formatDate(item.end_date),
                    ]
                        .filter(Boolean)
                        .join(" – ");

                    return (
                        <article key={item._id || index}>
                            <p className="ats-print-item-title">
                                {asText(item.position || item.title)}
                            </p>

                            <p>
                                {[
                                    asText(item.company),
                                    dates,
                                ]
                                    .filter(Boolean)
                                    .join(" | ")}
                            </p>

                            {asText(item.description) && (
                                <p className="ats-print-description">
                                    {asText(item.description)}
                                </p>
                            )}
                        </article>
                    );
                })}
            </Section>

            {/* PROJECTS */}

            <Section title="PROJECTS">
                {projects.map((item, index) => (
                    <article key={item._id || index}>
                        <p className="ats-print-item-title">
                            {asText(item.name || item.title)}
                        </p>

                        {asText(
                            item.type ||
                            item.technologies ||
                            item.tech_stack
                        ) && (
                            <p>
                                {asText(
                                    item.type ||
                                    item.technologies ||
                                    item.tech_stack
                                )}
                            </p>
                        )}

                        {asText(item.description) && (
                            <p className="ats-print-description">
                                {asText(item.description)}
                            </p>
                        )}
                    </article>
                ))}
            </Section>

            {/* EDUCATION */}

            <Section title="EDUCATION">
                {education.map((item, index) => {
                    const resultType = asText(
                        item.resultType || (item.gpa ? "gpa" : "")
                    ).toLowerCase();

                    const result = asText(
                        item.result || item.gpa
                    );

                    const resultLabels = {
                        percentage: "Percentage",
                        cgpa: "CGPA",
                        sgpa: "SGPA",
                        gpa: "GPA",
                        grade: "Grade",
                        marks: "Marks",
                    };

                    const resultText =
                        result &&
                        resultType &&
                        resultType !== "none"
                            ? `${resultLabels[resultType] || "Result"}: ${result}${resultType === "percentage" ? "%" : ""}`
                            : "";

                    return (
                        <article key={item._id || index}>
                            <p className="ats-print-item-title">
                                {[
                                    asText(item.degree),
                                    asText(item.field),
                                ]
                                    .filter(Boolean)
                                    .join(" – ")}
                            </p>

                            <p>
                                {[
                                    asText(item.institution),
                                    formatDate(item.graduation_date),
                                ]
                                    .filter(Boolean)
                                    .join(" | ")}
                            </p>

                            {resultText && <p>{resultText}</p>}
                        </article>
                    );
                })}
            </Section>

            {/* CERTIFICATIONS */}

            <Section title="CERTIFICATIONS">
                {certifications.map((item, index) => (
                    <p key={index}>
                        {typeof item === "string"
                            ? item
                            : [
                                asText(item.name || item.title),
                                asText(item.issuer),
                                asText(item.year),
                            ]
                                .filter(Boolean)
                                .join(" | ")}
                    </p>
                ))}
            </Section>

            {/* LANGUAGES */}

            <Section title="LANGUAGES">
                {languages.map((item, index) => (
                    <p key={index}>
                        {asText(item?.name || item?.language || item)}
                    </p>
                ))}
            </Section>

            {/* CUSTOM SECTIONS */}

            {customSections.map((section, index) => {
                const title = asText(
                    section.title ||
                    section.name ||
                    `Additional Information ${index + 1}`
                );

                const content = asText(
                    section.content ||
                    section.description ||
                    section.text ||
                    section.items
                );

                return (
                    <Section
                        key={section._id || index}
                        title={title.toUpperCase()}
                    >
                        {content && <p>{content}</p>}
                    </Section>
                );
            })}
        </main>
    );
};

export default ATSPrintLayout;