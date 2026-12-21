
import html2canvas from "html2canvas-pro";
import { jsPDF } from "jspdf";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PAGE_MARGIN_MM = 8;
const CAPTURE_WIDTH_PX = 794;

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
                    // Ignore optional image decoding errors.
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

const getSafeFileName = resume => {
    const name =
        resume.querySelector("h1")?.textContent?.trim() || "Resume";

    const safeName = name
        .replace(/[<>:"/\\|?*]/g, "")
        .split("")
        .filter(character => character.charCodeAt(0) >= 32)
        .join("")
        .replace(/\s+/g, "-")
        .slice(0, 80);

    return `${safeName || "Resume"}.pdf`;
};

export const downloadResumeAsPDF = async () => {
    const resume = document.getElementById("resume-preview");

    if (!resume) {
        throw new Error(
            "Resume preview not found. Please open the resume preview and try again."
        );
    }

    if (document.body.classList.contains("resume-pdf-exporting")) {
        throw new Error("Resume PDF export is already in progress.");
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

        document.body.classList.remove("resume-pdf-exporting");
    };

    try {
        document.body.classList.add("resume-pdf-exporting");

        if (document.fonts?.ready) {
            await document.fonts.ready;
        }

        await waitForImages(resume);
        await waitForLayout();

        // Standard A4 capture width.
        resume.style.setProperty(
            "width",
            `${CAPTURE_WIDTH_PX}px`,
            "important"
        );
        resume.style.setProperty("max-width", "none", "important");
        resume.style.setProperty("min-width", "0", "important");
        resume.style.setProperty("height", "auto", "important");
        resume.style.setProperty("min-height", "0", "important");
        resume.style.setProperty("max-height", "none", "important");
        resume.style.setProperty("margin", "0", "important");
        resume.style.setProperty("transform", "none", "important");
        resume.style.setProperty("zoom", "1", "important");
        resume.style.setProperty("box-sizing", "border-box", "important");
        resume.style.setProperty("overflow", "visible", "important");

        await waitForLayout();

        const rootRect = resume.getBoundingClientRect();

        const contentWidth = Math.max(
            CAPTURE_WIDTH_PX,
            resume.scrollWidth,
            Math.ceil(rootRect.width)
        );

        const contentHeight = Math.max(
            resume.scrollHeight,
            Math.ceil(rootRect.height)
        );

        if (!contentWidth || !contentHeight) {
            throw new Error("Unable to measure the resume preview.");
        }

        // Preserve only approved profile hyperlinks.
        const seenLinkTypes = new Set();

        const profileLinks = Array.from(
            resume.querySelectorAll("a[data-pdf-link]")
        )
            .map(anchor => {
                const type = anchor.dataset.pdfLink;

                const url = ALLOWED_PDF_LINKS.has(type)
                    ? normalizeUrl(anchor.getAttribute("href"))
                    : "";

                if (!url || seenLinkTypes.has(type)) return null;

                seenLinkTypes.add(type);

                const rect = anchor.getBoundingClientRect();

                if (!rect.width || !rect.height) return null;

                return {
                    url,
                    x: rect.left - rootRect.left,
                    y: rect.top - rootRect.top,
                    width: rect.width,
                    height: rect.height
                };
            })
            .filter(Boolean);

        // Capture complete resume.
        const canvas = await html2canvas(resume, {
            backgroundColor: "#ffffff",
            scale: 2,
            useCORS: true,
            allowTaint: false,
            logging: false,
            width: contentWidth,
            height: contentHeight,
            windowWidth: Math.max(
                document.documentElement.clientWidth,
                contentWidth
            ),
            scrollX: 0,
            scrollY: 0
        });

        if (!canvas.width || !canvas.height) {
            throw new Error("The resume image could not be generated.");
        }

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4",
            compress: true
        });

        const usableWidth =
            A4_WIDTH_MM - PAGE_MARGIN_MM * 2;

        const usableHeight =
            A4_HEIGHT_MM - PAGE_MARGIN_MM * 2;

        // Fit proportionally without stretching the resume.
        const widthScale = usableWidth / canvas.width;
        const heightScale = usableHeight / canvas.height;

        const scale = Math.min(
            1,
            widthScale,
            heightScale
        );

        const imageWidth = canvas.width * scale;
        const imageHeight = canvas.height * scale;

        const offsetX = (A4_WIDTH_MM - imageWidth) / 2;
        const offsetY = (A4_HEIGHT_MM - imageHeight) / 2;

        const imageData = canvas.toDataURL("image/png");

        pdf.addImage(
            imageData,
            "PNG",
            offsetX,
            offsetY,
            imageWidth,
            imageHeight,
            undefined,
            "FAST"
        );

        // Add clickable GitHub, LinkedIn and Portfolio links.
        const pdfUnitsPerCssPixel = imageWidth / contentWidth;

        profileLinks.forEach(link => {
            const x = offsetX + link.x * pdfUnitsPerCssPixel;
            const y = offsetY + link.y * pdfUnitsPerCssPixel;
            const width = link.width * pdfUnitsPerCssPixel;
            const height = link.height * pdfUnitsPerCssPixel;

            if (width > 0 && height > 0) {
                pdf.link(x, y, width, height, {
                    url: link.url
                });
            }
        });

        pdf.save(getSafeFileName(resume));

    } catch (error) {
        console.error("Resume PDF export error:", error);
        throw error;

    } finally {
        restore();
    }
};
