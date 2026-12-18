
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const PAGE_PADDING_PX = 28;

const ALLOWED_PDF_LINKS = [
    "github",
    "linkedin",
    "portfolio"
];

const waitForLayout = () =>
    new Promise(resolve => {
        requestAnimationFrame(() => {
            requestAnimationFrame(resolve);
        });
    });

const waitForImages = async (root) => {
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
                    // Continue if an optional image cannot be decoded.
                }
            }
        })
    );
};

const normalizeUrl = (value) => {
    if (!value) return "";

    try {
        const url = new URL(
            /^https?:\/\//i.test(value)
                ? value
                : `https://${value}`
        );

        if (!["http:", "https:"].includes(url.protocol)) {
            return "";
        }

        return url.href;
    } catch {
        return "";
    }
};

export const downloadResumeAsPDF = async () => {
    const resume = document.getElementById("resume-preview");

    if (!resume) {
        throw new Error("Resume preview not found.");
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
            anchor.setAttribute("href", href);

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

        // Prepare the resume for A4.
        resume.style.setProperty(
            "width",
            `${A4_WIDTH_PX}px`,
            "important"
        );

        resume.style.setProperty("max-width", "none", "important");
        resume.style.setProperty("min-width", "0", "important");
        resume.style.setProperty("height", "auto", "important");
        resume.style.setProperty("max-height", "none", "important");
        resume.style.setProperty("overflow", "visible", "important");
        resume.style.setProperty("margin", "0", "important");
        resume.style.setProperty("padding", "0", "important");
        resume.style.setProperty("border", "0", "important");
        resume.style.setProperty("transform", "none", "important");
        resume.style.setProperty("zoom", "1", "important");

        await waitForLayout();

        const contentHeight = Math.max(
            resume.scrollHeight,
            resume.getBoundingClientRect().height
        );

        if (!contentHeight) {
            throw new Error("Unable to measure resume content.");
        }

        const availableHeight =
            A4_HEIGHT_PX - PAGE_PADDING_PX * 2;

        const widthScale = A4_WIDTH_PX / resume.scrollWidth;
        const heightScale = availableHeight / contentHeight;

        const scale = Math.min(1, widthScale, heightScale);

        resume.style.setProperty(
            "--resume-print-scale",
            String(scale)
        );

        // Preserve only GitHub, LinkedIn and Portfolio hyperlinks.
        const anchors = Array.from(
            resume.querySelectorAll("a[href]")
        );

        anchors.forEach(anchor => {
            const linkType = anchor.dataset.pdfLink;

            if (!ALLOWED_PDF_LINKS.includes(linkType)) {
                return;
            }

            const validUrl = normalizeUrl(anchor.getAttribute("href"));

            if (!validUrl) {
                return;
            }

            changedAnchors.push({
                anchor,
                href: anchor.getAttribute("href"),
                target: anchor.getAttribute("target"),
                rel: anchor.getAttribute("rel")
            });

            anchor.setAttribute("href", validUrl);
            anchor.setAttribute("target", "_blank");
            anchor.setAttribute("rel", "noopener noreferrer");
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

        console.error("PDF export error:", error);

        throw error;
    }
};
