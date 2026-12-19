
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

const PAGE_TOP_PX = 0;
const PAGE_BOTTOM_PX = 0;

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
                    // A broken optional image should not block PDF printing.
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
        throw new Error("PDF export is already in progress.");
    }

    const templateRoot = resume.firstElementChild;

    const originalResumeStyle = resume.getAttribute("style");

    const originalTemplateStyle = templateRoot
        ? templateRoot.getAttribute("style")
        : null;

    const changedAnchors = [];

    let restored = false;

    const restore = () => {
        if (restored) return;

        restored = true;

        // Restore all original hyperlinks.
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

        // Restore original preview styles.
        if (originalResumeStyle === null) {
            resume.removeAttribute("style");
        } else {
            resume.setAttribute("style", originalResumeStyle);
        }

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
        // Wait for fonts, images and browser layout.
        if (document.fonts?.ready) {
            await document.fonts.ready;
        }

        await waitForImages(resume);
        await waitForLayout();

        /*
         * Set the outer resume to the full A4 width.
         */
        resume.style.setProperty(
            "width",
            `${A4_WIDTH_PX}px`,
            "important"
        );

        resume.style.setProperty(
            "min-width",
            `${A4_WIDTH_PX}px`,
            "important"
        );

        resume.style.setProperty(
            "max-width",
            `${A4_WIDTH_PX}px`,
            "important"
        );

        resume.style.setProperty(
            "height",
            "auto",
            "important"
        );

        resume.style.setProperty(
            "min-height",
            "0",
            "important"
        );

        resume.style.setProperty(
            "max-height",
            "none",
            "important"
        );

        resume.style.setProperty(
            "margin",
            "0",
            "important"
        );

        resume.style.setProperty(
            "padding",
            "0",
            "important"
        );

        resume.style.setProperty(
            "border",
            "0",
            "important"
        );

        resume.style.setProperty(
            "overflow",
            "visible",
            "important"
        );

        resume.style.setProperty(
            "transform",
            "none",
            "important"
        );

        resume.style.setProperty(
            "zoom",
            "1",
            "important"
        );

        resume.style.setProperty(
            "box-sizing",
            "border-box",
            "important"
        );

        /*
         * Remove the inner max-width restriction
         * from the selected template.
         */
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

        await waitForLayout();

        /*
         * Measure the complete content after
         * removing the template width restriction.
         */
        const contentWidth = Math.max(
            resume.scrollWidth,
            resume.getBoundingClientRect().width
        );

        const contentHeight = Math.max(
            resume.scrollHeight,
            resume.getBoundingClientRect().height
        );

        if (!contentWidth || !contentHeight) {
            throw new Error(
                "Unable to measure the resume. Please reopen the preview and try again."
            );
        }

        /*
         * Scale only when content exceeds A4 width
         * or A4 height.
         *
         * Content is never enlarged beyond 100%.
         */
        const availableHeight =
            A4_HEIGHT_PX - PAGE_TOP_PX - PAGE_BOTTOM_PX;

        const widthScale = A4_WIDTH_PX / contentWidth;

        const heightScale = availableHeight / contentHeight;

        const scale = Math.min(
            1,
            widthScale,
            heightScale
        );

        resume.style.setProperty(
            "zoom",
            String(scale),
            "important"
        );

        await waitForLayout();

        /*
         * Preserve only GitHub, LinkedIn and Portfolio.
         * All other anchor hyperlinks are removed temporarily.
         */
        resume.querySelectorAll("a").forEach(anchor => {
            const originalHref = anchor.getAttribute("href");

            const linkType = anchor.dataset.pdfLink;

            const normalizedHref = ALLOWED_PDF_LINKS.has(linkType)
                ? normalizeUrl(originalHref)
                : "";

            changedAnchors.push({
                anchor,
                href: originalHref,
                target: anchor.getAttribute("target"),
                rel: anchor.getAttribute("rel")
            });

            if (normalizedHref) {
                anchor.setAttribute("href", normalizedHref);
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
