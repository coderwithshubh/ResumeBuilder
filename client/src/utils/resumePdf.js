
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const PAGE_MARGIN_PX = 0;

const ALLOWED_PDF_LINKS = new Set([
    "github",
    "linkedin",
    "portfolio"
]);

const waitForLayout = () =>
    new Promise(resolve => {
        requestAnimationFrame(() => {
            requestAnimationFrame(resolve);
        });
    });

const waitForImages = async root => {
    const images = Array.from(root.querySelectorAll("img"));

    await Promise.all(
        images.map(async image => {
            if (!image.complete) {
                await new Promise(resolve => {
                    image.addEventListener("load", resolve, { once: true });
                    image.addEventListener("error", resolve, { once: true });
                });
            }

            if (typeof image.decode === "function") {
                try {
                    await image.decode();
                } catch {
                    // An optional broken image should not block PDF export.
                }
            }
        })
    );
};

const normalizeUrl = value => {
    if (typeof value !== "string" || !value.trim()) return "";

    try {
        const raw = value.trim();

        const url = new URL(
            /^https?:\/\//i.test(raw) ? raw : `https://${raw}`
        );

        return ["http:", "https:"].includes(url.protocol)
            ? url.href
            : "";
    } catch {
        return "";
    }
};

export const downloadResumeAsPDF = async () => {
    const resume = document.getElementById("resume-preview");

    if (!resume) {
        throw new Error(
            "Resume preview not found. Open the resume preview and try again."
        );
    }

    if (document.body.classList.contains("resume-printing")) {
        throw new Error("Resume PDF export is already in progress.");
    }

    const templateRoot = resume.firstElementChild;

    const originalResumeStyle = resume.getAttribute("style");

    const originalTemplateStyle =
        templateRoot?.getAttribute("style") ?? null;

    const changedAnchors = [];

    let restored = false;

    const restore = () => {
        if (restored) return;

        restored = true;

        // Restore original hyperlinks.
        changedAnchors.forEach(({ anchor, href, target, rel }) => {
            if (href === null) {
                anchor.removeAttribute("href");
            } else {
                anchor.setAttribute("href", href);
            }

            if (target === null) {
                anchor.removeAttribute("target");
            } else {
                anchor.setAttribute("target", target);
            }

            if (rel === null) {
                anchor.removeAttribute("rel");
            } else {
                anchor.setAttribute("rel", rel);
            }
        });

        // Restore original resume styles.
        if (originalResumeStyle === null) {
            resume.removeAttribute("style");
        } else {
            resume.setAttribute("style", originalResumeStyle);
        }

        // Restore original template styles.
        if (templateRoot) {
            if (originalTemplateStyle === null) {
                templateRoot.removeAttribute("style");
            } else {
                templateRoot.setAttribute("style", originalTemplateStyle);
            }
        }

        document.body.classList.remove("resume-printing");

        window.removeEventListener("afterprint", restore);
    };

    try {
        // Wait for fonts, images and layout.
        if (document.fonts?.ready) {
            await document.fonts.ready;
        }

        await waitForImages(resume);
        await waitForLayout();

        /*
         * Set the layout to full A4 width.
         * Remove the selected template's max-width restriction.
         */
        const setLayout = scale => {
            const layoutWidth = A4_WIDTH_PX / scale;

            resume.style.setProperty(
                "position",
                "absolute",
                "important"
            );

            resume.style.setProperty("top", "0", "important");
            resume.style.setProperty("left", "0", "important");

            resume.style.setProperty(
                "width",
                `${layoutWidth}px`,
                "important"
            );

            resume.style.setProperty(
                "min-width",
                `${layoutWidth}px`,
                "important"
            );

            resume.style.setProperty(
                "max-width",
                "none",
                "important"
            );

            resume.style.setProperty("height", "auto", "important");
            resume.style.setProperty("min-height", "0", "important");
            resume.style.setProperty("max-height", "none", "important");

            resume.style.setProperty("margin", "0", "important");
            resume.style.setProperty("padding", "0", "important");
            resume.style.setProperty("border", "0", "important");

            resume.style.setProperty(
                "overflow",
                "visible",
                "important"
            );

            resume.style.setProperty("transform", "none", "important");

            resume.style.setProperty(
                "transform-origin",
                "top left",
                "important"
            );

            resume.style.setProperty(
                "zoom",
                String(scale),
                "important"
            );

            resume.style.setProperty(
                "box-sizing",
                "border-box",
                "important"
            );

            if (templateRoot) {
                templateRoot.style.setProperty(
                    "width",
                    "100%",
                    "important"
                );

                templateRoot.style.setProperty(
                    "min-width",
                    "0",
                    "important"
                );

                templateRoot.style.setProperty(
                    "max-width",
                    "none",
                    "important"
                );

                templateRoot.style.setProperty(
                    "margin-left",
                    "0",
                    "important"
                );

                templateRoot.style.setProperty(
                    "margin-right",
                    "0",
                    "important"
                );

                templateRoot.style.setProperty(
                    "box-sizing",
                    "border-box",
                    "important"
                );
            }
        };

        /*
         * Fit the complete resume into one A4 page.
         * Layout width increases as scale decreases,
         * so the visible resume continues to use the A4 width.
         */
        const availableHeight =
            A4_HEIGHT_PX - PAGE_MARGIN_PX * 2;

        let scale = 1;

        let renderedHeight = 0;

        for (let attempt = 0; attempt < 12; attempt += 1) {
            setLayout(scale);

            await waitForLayout();

            renderedHeight = Math.max(
                resume.getBoundingClientRect().height,
                resume.scrollHeight * scale
            );

            const renderedWidth =
                resume.getBoundingClientRect().width;

            if (!renderedHeight || !renderedWidth) {
                throw new Error(
                    "Unable to measure the resume. Please reopen the preview and try again."
                );
            }

            if (renderedHeight <= availableHeight + 1) {
                break;
            }

            const nextScale =
                scale *
                (availableHeight / renderedHeight) *
                0.995;

            scale = Math.min(
                scale,
                Math.max(0.001, nextScale)
            );
        }

        // Apply the final scale.
        setLayout(scale);

        await waitForLayout();

        const finalHeight =
            resume.getBoundingClientRect().height;

        if (finalHeight > availableHeight + 2) {
            scale *=
                (availableHeight / finalHeight) * 0.99;

            setLayout(scale);

            await waitForLayout();
        }

        /*
         * Preserve only GitHub, LinkedIn and Portfolio.
         * Other anchor hyperlinks are temporarily removed.
         */
        resume.querySelectorAll("a").forEach(anchor => {
            const href = anchor.getAttribute("href");

            const type = anchor.dataset.pdfLink;

            const normalized = ALLOWED_PDF_LINKS.has(type)
                ? normalizeUrl(href)
                : "";

            changedAnchors.push({
                anchor,
                href,
                target: anchor.getAttribute("target"),
                rel: anchor.getAttribute("rel")
            });

            if (normalized) {
                anchor.setAttribute("href", normalized);
            } else {
                anchor.removeAttribute("href");
                anchor.removeAttribute("target");
                anchor.removeAttribute("rel");
            }
        });

        document.body.classList.add("resume-printing");

        await waitForLayout();

        window.addEventListener(
            "afterprint",
            restore,
            { once: true }
        );

        window.print();

    } catch (error) {
        restore();

        console.error("Resume PDF export error:", error);

        throw error;
    }
};
