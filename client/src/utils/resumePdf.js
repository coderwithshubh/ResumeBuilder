
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PDF_MARGIN_MM = 5;
const RESUME_WIDTH_PX = 794;

const waitForLayout = () =>
    new Promise((resolve) => {
        requestAnimationFrame(() => {
            requestAnimationFrame(resolve);
        });
    });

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

const normalizeUrl = (value) => {
    if (!value) return "";

    const trimmed = value.trim();

    if (/^(https?:\/\/|mailto:|tel:)/i.test(trimmed)) {
        return trimmed;
    }

    return `https://${trimmed}`;
};

// Convert OKLCH colors into RGB colors.
// html2canvas does not reliably support OKLCH.
const oklchToRgb = (value) => {
    const match = value.match(
        /oklch\(\s*([+-]?[\d.]+%?)\s+([+-]?[\d.]+%?)\s+([+-]?[\d.]+)(deg|rad|turn)?(?:\s*\/\s*([+-]?[\d.]+%?))?\s*\)/i
    );

    if (!match) return value;

    let [, lightness, chroma, hue, hueUnit, alpha] = match;

    let L = lightness.endsWith("%")
        ? parseFloat(lightness) / 100
        : parseFloat(lightness);

    let C = chroma.endsWith("%")
        ? (parseFloat(chroma) / 100) * 0.4
        : parseFloat(chroma);

    let H = parseFloat(hue);

    if (hueUnit === "rad") H = H * (180 / Math.PI);
    if (hueUnit === "turn") H = H * 360;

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
                : 1.055 * Math.sign(channel) *
                  Math.abs(channel) ** (1 / 2.4) - 0.055;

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

// Replace unsupported colors in the cloned resume's computed styles.
const fixUnsupportedColors = (root) => {
    const elements = [root, ...root.querySelectorAll("*")];

    elements.forEach((element) => {
        const computedStyle = window.getComputedStyle(element);

        for (let i = 0; i < computedStyle.length; i++) {
            const property = computedStyle[i];
            const value = computedStyle.getPropertyValue(property);

            if (value.includes("oklch(")) {
                element.style.setProperty(
                    property,
                    convertOklchValues(value),
                    "important"
                );
            }
        }
    });
};

// Create clickable email, phone and website links in the clone.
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

        textNode.parentNode?.replaceChild(anchor, textNode);
    });
};

// Add PDF link annotations using the cloned resume's actual positions.
const addLinkAnnotations = (
    pdf,
    element,
    imageX,
    imageY,
    scaleX,
    scaleY
) => {
    const links = element.querySelectorAll("a[href]");
    const rootRect = element.getBoundingClientRect();

    links.forEach((link) => {
        const rect = link.getBoundingClientRect();
        const href = link.getAttribute("href");

        if (!href || !rect.width || !rect.height) return;

        const x = imageX + (rect.left - rootRect.left) * scaleX;
        const y = imageY + (rect.top - rootRect.top) * scaleY;

        const width = rect.width * scaleX;
        const height = rect.height * scaleY;

        pdf.link(x, y, width, height, {
            url: normalizeUrl(href)
        });
    });
};

export const generateResumePDF = async () => {
    const resume = document.getElementById("resume-preview");

    if (!resume) {
        throw new Error("Resume preview not found");
    }

    if (document.fonts?.ready) {
        await document.fonts.ready;
    }

    await waitForImages(resume);
    await waitForLayout();

    const clone = resume.cloneNode(true);

    clone.removeAttribute("id");

    Object.assign(clone.style, {
        width: `${RESUME_WIDTH_PX}px`,
        maxWidth: "none",
        height: "auto",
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

    try {
        // First fix unsupported colors.
        fixUnsupportedColors(clone);

        // Then create clickable contact links.
        makeContactLinks(clone);

        await waitForImages(clone);
        await waitForLayout();

        // Capture the cloned resume.
        const canvas = await html2canvas(clone, {
            scale: 2,
            useCORS: true,
            allowTaint: false,
            backgroundColor: "#ffffff",
            logging: false,
            windowWidth: RESUME_WIDTH_PX,
            onclone: (clonedDocument) => {
                const clonedResume = clonedDocument.body.querySelector(
                    "body > div[style*='-100000px']"
                );

                if (clonedResume) {
                    fixUnsupportedColors(clonedResume);
                }
            }
        });

        const imageData = canvas.toDataURL("image/jpeg", 0.98);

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

        // Fit the entire resume onto one A4 page.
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

        // Add clickable links to the generated PDF.
        const scaleX = imageWidth / canvas.width;
        const scaleY = imageHeight / canvas.height;

        addLinkAnnotations(
            pdf,
            clone,
            x,
            y,
            scaleX,
            scaleY
        );

        return pdf.output("blob");
    } finally {
        clone.remove();
    }
};

export const downloadResumeAsPDF = async () => {
    const blob = await generateResumePDF();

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
