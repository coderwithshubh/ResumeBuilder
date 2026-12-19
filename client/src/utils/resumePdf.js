
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const PAGE_TOP_PX = 18;
const PAGE_BOTTOM_PX = 18;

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
                    // A failed optional image must not block PDF export.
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

    const originalStyle = resume.getAttribute("style");
    const changedAnchors = [];
    let restored = false;

    const restore = () => {
        if (restored) return;

        restored = true;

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

        if (originalStyle === null) {
            resume.removeAttribute("style");
        } else {
            resume.setAttribute("style", originalStyle);
        }

        document.body.classList.remove("resume-printing");
        window.removeEventListener("afterprint", restore);
    };

    try {
        if (document.fonts?.ready) {
            await document.fonts.ready;
        }

        await waitForImages(resume);
        await waitForLayout();

        // Give every template the same A4 content width before measuring.
        resume.style.setProperty(
            "width",
            `${A4_WIDTH_PX}px`,
            "important"
        );

        resume.style.setProperty("max-width", "none", "important");
        resume.style.setProperty("min-width", "0", "important");
        resume.style.setProperty("height", "auto", "important");
        resume.style.setProperty("min-height", "0", "important");
        resume.style.setProperty("max-height", "none", "important");
        resume.style.setProperty("margin", "0", "important");
        resume.style.setProperty("padding", "0", "important");
        resume.style.setProperty("border", "0", "important");
        resume.style.setProperty("overflow", "visible", "important");
        resume.style.setProperty("transform", "none", "important");
        resume.style.setProperty("zoom", "1", "important");

        await waitForLayout();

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

        const availableHeight =
            A4_HEIGHT_PX - PAGE_TOP_PX - PAGE_BOTTOM_PX;

        const scale = Math.min(
            1,
            A4_WIDTH_PX / contentWidth,
            availableHeight / contentHeight
        );

        // CSS zoom scales layout as well as appearance.
        resume.style.setProperty("zoom", String(scale), "important");

        // Preserve only the three explicitly permitted profile links.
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
                // Keep visible text, but remove the hyperlink.
                anchor.removeAttribute("href");
            }
        });

        document.body.classList.add("resume-printing");

        await waitForLayout();

        window.addEventListener("afterprint", restore, { once: true });

        window.print();

    } catch (error) {
        restore();

        console.error("Resume PDF export error:", error);

        throw error;
    }
};
