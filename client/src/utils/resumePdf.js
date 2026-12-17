
const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;
const PAGE_PADDING_PX = 28;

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

export const downloadResumeAsPDF = async () => {
    const resume = document.getElementById("resume-preview");

    if (!resume) {
        throw new Error("Resume preview not found.");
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

        // Use a fixed A4 content width for every template.
        resume.style.setProperty("width", `${A4_WIDTH_PX}px`, "important");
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

        const availableHeight = A4_HEIGHT_PX - PAGE_PADDING_PX * 2;

        const scale = Math.min(
            1,
            availableHeight / contentHeight
        );

        // Center the proportionally scaled resume horizontally.
        resume.style.setProperty(
            "--resume-print-scale",
            String(scale)
        );

        document.body.classList.add("resume-printing");

        await waitForLayout();

        window.addEventListener("afterprint", restore, { once: true });

        window.print();

    } catch (error) {
        restore();
        console.error("PDF export error:", error);
        throw error;
    }
};
