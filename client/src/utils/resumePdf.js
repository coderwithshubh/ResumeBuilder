
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const PAGE_SAFETY_PX = 18;

const waitForLayout = () => new Promise(resolve => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
});

const waitForImages = async (root) => {
    const images = Array.from(root.querySelectorAll("img"));

    await Promise.all(images.map(async image => {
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
                // A failed optional image should not prevent PDF export.
            }
        }
    }));
};

/**
 * Opens the browser's Save as PDF dialog for the selected resume template.
 * Fits the complete preview onto one A4 page without changing its layout ratio.
 * Existing template anchors are retained, so GitHub, LinkedIn and Portfolio
 * links remain clickable in browsers that preserve hyperlinks when printing.
 */
export const downloadResumeAsPDF = async () => {
    const resume = document.getElementById("resume-preview");

    if (!resume) {
        throw new Error("Resume preview not found. Please open the preview and try again.");
    }

    if (document.body.classList.contains("resume-printing")) {
        throw new Error("PDF export is already in progress.");
    }

    const originalStyle = resume.getAttribute("style");
    let restored = false;

    const restore = () => {
        if (restored) return;
        restored = true;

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

        // Preserve the actual responsive width used by the on-screen preview.
        const previewWidth = resume.getBoundingClientRect().width;

        if (!previewWidth) {
            throw new Error("Unable to measure the resume preview.");
        }

        resume.style.setProperty("width", `${previewWidth}px`, "important");
        resume.style.setProperty("max-width", "none", "important");
        resume.style.setProperty("height", "auto", "important");
        resume.style.setProperty("max-height", "none", "important");
        resume.style.setProperty("overflow", "visible", "important");
        resume.style.setProperty("margin", "0", "important");
        resume.style.setProperty("zoom", "1", "important");
        resume.style.setProperty("transform", "none", "important");

        await waitForLayout();

        const contentHeight = Math.max(
            resume.scrollHeight,
            resume.getBoundingClientRect().height
        );

        if (!contentHeight) {
            throw new Error("Unable to measure the resume content.");
        }

        // Fit both dimensions proportionally; never distort the template.
        const widthScale = A4_WIDTH_PX / previewWidth;
        const heightScale = (A4_HEIGHT_PX - PAGE_SAFETY_PX) / contentHeight;
        const scale = Math.min(widthScale, heightScale);

        resume.style.setProperty("zoom", String(scale), "important");
        resume.style.setProperty("transform-origin", "top left", "important");

        await waitForLayout();

        document.body.classList.add("resume-printing");
        window.addEventListener("afterprint", restore, { once: true });

        window.print();
        restore();
    } catch (error) {
        restore();
        console.error("Resume PDF export error:", error);
        throw error;
    }
};
