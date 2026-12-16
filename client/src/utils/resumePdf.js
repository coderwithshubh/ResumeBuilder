
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PDF_MARGIN_MM = 5;
const RESUME_WIDTH_PX = 794;
const CAPTURE_SCALE = 2;

/* ----------------------------------
   WAIT FOR LAYOUT
---------------------------------- */

const waitForLayout = () =>
    new Promise((resolve) => {
        requestAnimationFrame(() => {
            requestAnimationFrame(resolve);
        });
    });

/* ----------------------------------
   WAIT FOR IMAGES
---------------------------------- */

const waitForImages = async (element) => {
    const images = Array.from(element.querySelectorAll("img"));

    await Promise.all(
        images.map((img) => {
            if (img.complete) return Promise.resolve();

            return new Promise((resolve) => {
                img.addEventListener("load", resolve, { once: true });
                img.addEventListener("error", resolve, { once: true });
            });
        })
    );
};

/* ----------------------------------
   NORMALIZE URL
---------------------------------- */

const normalizeUrl = (value) => {
    if (!value) return "";

    const trimmed = value.trim();

    if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) {
        return trimmed;
    }

    return `https://${trimmed}`;
};

/* ----------------------------------
   OKLCH TO RGB CONVERSION
---------------------------------- */

const oklchToRgb = (value) => {
    const match = value.match(
        /oklch\(\s*([+-]?[\d.]+%?)\s+([+-]?[\d.]+%?)\s+([+-]?[\d.]+)(deg|rad|turn)?(?:\s*\/\s*([+-]?[\d.]+%?))?\s*\)/i
    );

    if (!match) return value;

    let [, lightness, chroma, hue, hueUnit, alpha] = match;

    const L = lightness.endsWith("%")
        ? parseFloat(lightness) / 100
        : parseFloat(lightness);

    const C = chroma.endsWith("%")
        ? (parseFloat(chroma) / 100) * 0.4
        : parseFloat(chroma);

    let H = parseFloat(hue);

    if (hueUnit === "rad") H *= 180 / Math.PI;
    if (hueUnit === "turn") H *= 360;

    const radians = (H * Math.PI) / 180;

    const a = C * Math.cos(radians);
    const b = C * Math.sin(radians);

    const l_ = L + 0.3963377774 * a + 0.2158037573 * b;
    const m_ = L - 0.1055613458 * a - 0.0638541728 * b;
    const s_ = L - 0.0894841775 * a - 1.291485548 * b;

    const l = l_ ** 3;
    const m = m_ ** 3;
    const s = s_ ** 3;

    const linearR =
        4.0767416621 * l -
        3.3077115913 * m +
        0.2309699292 * s;

    const linearG =
        -1.2684380046 * l +
        2.6097574011 * m -
        0.3413193965 * s;

    const linearB =
        -0.0041960863 * l -
        0.7034186147 * m +
        1.707614701 * s;

    const toSrgb = (channel) => {
        const corrected =
            channel <= 0.0031308
                ? 12.92 * channel
                : 1.055 *
                    Math.sign(channel) *
                    Math.abs(channel) ** (1 / 2.4) -
                  0.055;

        return Math.round(
            Math.max(0, Math.min(1, corrected)) * 255
        );
    };

    const r = toSrgb(linearR);
    const g = toSrgb(linearG);
    const blue = toSrgb(linearB);

    if (alpha) {
        const opacity = alpha.endsWith("%")
            ? parseFloat(alpha) / 100
            : parseFloat(alpha);

        return `rgba(${r}, ${g}, ${blue}, ${opacity})`;
    }

    return `rgb(${r}, ${g}, ${blue})`;
};

const convertOklchValues = (value) => {
    if (!value || !value.includes("oklch(")) return value;

    return value.replace(
        /oklch\([^)]*\)/gi,
        (color) => oklchToRgb(color)
    );
};

/* ----------------------------------
   FIX UNSUPPORTED CSS COLORS
---------------------------------- */

const fixUnsupportedColors = (root) => {
    const elements = [
        root,
        ...root.querySelectorAll("*")
    ];

    elements.forEach((element) => {
        const computedStyle = window.getComputedStyle(element);

        const properties = [
            "color",
            "background-color",
            "border-color",
            "border-top-color",
            "border-right-color",
            "border-bottom-color",
            "border-left-color",
            "outline-color",
            "text-decoration-color",
            "fill",
            "stroke",
            "box-shadow"
        ];

        properties.forEach((property) => {
            const value = computedStyle.getPropertyValue(property);

            if (value && value.includes("oklch(")) {
                element.style.setProperty(
                    property,
                    convertOklchValues(value),
                    "important"
                );
            }
        });

        // Fix inline CSS custom properties.
        Array.from(element.style).forEach((property) => {
            const value = element.style.getPropertyValue(property);

            if (value.includes("oklch(")) {
                element.style.setProperty(
                    property,
                    convertOklchValues(value),
                    "important"
                );
            }
        });
    });

    // Fix OKLCH values inside cloned style tags.
    root.querySelectorAll("style").forEach((styleTag) => {
        styleTag.textContent = convertOklchValues(
            styleTag.textContent
        );
    });
};

/* ----------------------------------
   CREATE CONTACT LINKS
---------------------------------- */

const makeContactLinks = (root) => {
    const walker = document.createTreeWalker(
        root,
        NodeFilter.SHOW_TEXT
    );

    const textNodes = [];
    let node;

    while ((node = walker.nextNode())) {
        if (node.nodeValue?.trim()) {
            textNodes.push(node);
        }
    }

    textNodes.forEach((textNode) => {
        const value = textNode.nodeValue.trim();

        if (textNode.parentElement?.closest("a")) return;

        let href = "";

        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
            href = `mailto:${value}`;
        } else if (/^\+?[\d\s().-]{7,}$/.test(value)) {
            const phone = value.replace(/[^\d+]/g, "");
            href = `tel:${phone}`;
        } else if (
            /^(https?:\/\/)?(www\.)?(linkedin\.com|github\.com|[a-z0-9-]+\.[a-z]{2,})/i.test(value)
        ) {
            href = normalizeUrl(value);
        }

        if (!href) return;

        const anchor = document.createElement("a");

        anchor.href = href;
        anchor.textContent = value;
        anchor.style.color = "inherit";
        anchor.style.textDecoration = "none";

        textNode.parentNode?.replaceChild(
            anchor,
            textNode
        );
    });
};

/* ----------------------------------
   PREPARE RESUME CLONE
---------------------------------- */

const prepareResumeClone = async (resume) => {
    const clone = resume.cloneNode(true);

    clone.removeAttribute("id");

    Object.assign(clone.style, {
        width: `${RESUME_WIDTH_PX}px`,
        maxWidth: "none",
        height: "auto",
        minHeight: "0",
        margin: "0",
        padding: "0",
        transform: "none",
        zoom: "1",
        position: "fixed",
        left: "-100000px",
        top: "0",
        background: "#ffffff",
        overflow: "visible"
    });

    document.body.appendChild(clone);

    await waitForImages(clone);

    fixUnsupportedColors(clone);
    makeContactLinks(clone);

    await waitForLayout();
    await waitForImages(clone);

    return clone;
};

/* ----------------------------------
   CAPTURE RESUME
---------------------------------- */

const captureResume = async (clone) => {
    return await html2canvas(clone, {
        scale: CAPTURE_SCALE,
        useCORS: true,
        allowTaint: false,
        backgroundColor: "#ffffff",
        logging: false,
        windowWidth: RESUME_WIDTH_PX,

        onclone: (clonedDocument) => {
            const clonedResume =
                clonedDocument.body.querySelector(
                    '[style*="-100000px"]'
                );

            if (clonedResume) {
                fixUnsupportedColors(clonedResume);
            }
        }
    });
};

/* ----------------------------------
   CREATE PDF
---------------------------------- */

const createPdf = (canvas, clone, layout) => {
    const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true
    });

    const availableWidth =
        A4_WIDTH_MM - PDF_MARGIN_MM * 2;

    const availableHeight =
        A4_HEIGHT_MM - PDF_MARGIN_MM * 2;

    const imageData = canvas.toDataURL(
        "image/jpeg",
        0.98
    );

    const isSinglePage = layout === "single";

    /* ----------------------------------
       SINGLE PAGE MODE
    ---------------------------------- */

    if (isSinglePage) {
        const scale = Math.min(
            availableWidth / canvas.width,
            availableHeight / canvas.height
        );

        const imageWidth = canvas.width * scale;
        const imageHeight = canvas.height * scale;

        const x = (A4_WIDTH_MM - imageWidth) / 2;
        const y = (A4_HEIGHT_MM - imageHeight) / 2;

        pdf.addImage(
            imageData,
            "JPEG",
            x,
            y,
            imageWidth,
            imageHeight,
            undefined,
            "FAST"
        );

        // Add clickable links.
        const rect = clone.getBoundingClientRect();

        const scaleX = imageWidth / rect.width;
        const scaleY = imageHeight / rect.height;

        clone.querySelectorAll("a[href]").forEach((link) => {
            const linkRect = link.getBoundingClientRect();

            if (!linkRect.width || !linkRect.height) return;

            const linkX =
                x + (linkRect.left - rect.left) * scaleX;

            const linkY =
                y + (linkRect.top - rect.top) * scaleY;

            pdf.link(
                linkX,
                linkY,
                linkRect.width * scaleX,
                linkRect.height * scaleY,
                {
                    url: normalizeUrl(link.getAttribute("href"))
                }
            );
        });

        return pdf;
    }

    /* ----------------------------------
       MULTIPLE PAGE MODE
    ---------------------------------- */

    // Keep the same scale across every page.
    const scale = availableWidth / canvas.width;

    const pageCanvasHeight = Math.floor(
        availableHeight / scale
    );

    const cssPixelsPerPage =
        pageCanvasHeight / CAPTURE_SCALE;

    const totalPages = Math.ceil(
        canvas.height / pageCanvasHeight
    );

    for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
        if (pageIndex > 0) {
            pdf.addPage("a4", "portrait");
        }

        const sourceY = pageIndex * pageCanvasHeight;

        const currentHeight = Math.min(
            pageCanvasHeight,
            canvas.height - sourceY
        );

        // Crop original canvas without stretching.
        const pageCanvas = document.createElement("canvas");

        pageCanvas.width = canvas.width;
        pageCanvas.height = currentHeight;

        const context = pageCanvas.getContext("2d");

        if (!context) {
            throw new Error("Unable to create PDF page canvas");
        }

        context.fillStyle = "#ffffff";

        context.fillRect(
            0,
            0,
            pageCanvas.width,
            pageCanvas.height
        );

        context.drawImage(
            canvas,
            0,
            sourceY,
            canvas.width,
            currentHeight,
            0,
            0,
            canvas.width,
            currentHeight
        );

        const pageImage = pageCanvas.toDataURL(
            "image/jpeg",
            0.98
        );

        const imageWidth = availableWidth;
        const imageHeight = currentHeight * scale;

        pdf.addImage(
            pageImage,
            "JPEG",
            PDF_MARGIN_MM,
            PDF_MARGIN_MM,
            imageWidth,
            imageHeight,
            undefined,
            "FAST"
        );
    }

    /* ----------------------------------
       ADD CLICKABLE LINKS ON ALL PAGES
    ---------------------------------- */

    const rootRect = clone.getBoundingClientRect();

    const links = clone.querySelectorAll("a[href]");

    links.forEach((link) => {
        const rect = link.getBoundingClientRect();

        if (!rect.width || !rect.height) return;

        const left = rect.left - rootRect.left;
        const top = rect.top - rootRect.top;

        const width = rect.width;
        const height = rect.height;

        const firstPage = Math.floor(
            top / cssPixelsPerPage
        );

        const lastPage = Math.floor(
            Math.max(top + height - 0.01, 0) /
            cssPixelsPerPage
        );

        for (
            let pageIndex = firstPage;
            pageIndex <= lastPage && pageIndex < totalPages;
            pageIndex++
        ) {
            const pageTop =
                pageIndex * cssPixelsPerPage;

            const pageBottom =
                pageTop + cssPixelsPerPage;

            const visibleTop = Math.max(top, pageTop);

            const visibleBottom = Math.min(
                top + height,
                pageBottom
            );

            if (visibleBottom <= visibleTop) continue;

            const linkX =
                PDF_MARGIN_MM + left * scale;

            const linkY =
                PDF_MARGIN_MM +
                (visibleTop - pageTop) * scale;

            const linkWidth = width * scale;

            const linkHeight =
                (visibleBottom - visibleTop) * scale;

            pdf.setPage(pageIndex + 1);

            pdf.link(
                linkX,
                linkY,
                linkWidth,
                linkHeight,
                {
                    url: normalizeUrl(link.getAttribute("href"))
                }
            );
        }
    });

    return pdf;
};

/* ----------------------------------
   GENERATE RESUME PDF
---------------------------------- */

export const generateResumePDF = async ({
    layout = "multiple"
} = {}) => {
    const resume = document.getElementById("resume-preview");

    if (!resume) {
        throw new Error("Resume preview not found");
    }

    if (!["single", "multiple"].includes(layout)) {
        throw new Error("Invalid PDF layout option");
    }

    if (document.fonts?.ready) {
        await document.fonts.ready;
    }

    await waitForImages(resume);
    await waitForLayout();

    let clone;

    try {
        clone = await prepareResumeClone(resume);

        const canvas = await captureResume(clone);

        if (!canvas.width || !canvas.height) {
            throw new Error("Resume canvas is empty");
        }

        const pdf = createPdf(
            canvas,
            clone,
            layout
        );

        return pdf.output("blob");
    } finally {
        if (clone) {
            clone.remove();
        }
    }
};

/* ----------------------------------
   DOWNLOAD RESUME PDF
---------------------------------- */

export const downloadResumeAsPDF = async ({
    layout = "multiple"
} = {}) => {
    const blob = await generateResumePDF({
        layout
    });

    const fileUrl = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = fileUrl;
    link.download = "My_Resume.pdf";

    document.body.appendChild(link);

    link.click();
    link.remove();

    setTimeout(() => {
        URL.revokeObjectURL(fileUrl);
    }, 1000);

    return blob;
};
