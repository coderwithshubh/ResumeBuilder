
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;
const PDF_MARGIN_MM = 5;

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

// Add clickable links to contact text in the cloned PDF content.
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

const addLinkAnnotations = (pdf, originalElement, scaleX, scaleY) => {
    const links = originalElement.querySelectorAll("a[href]");
    const rootRect = originalElement.getBoundingClientRect();

    links.forEach((link) => {
        const rect = link.getBoundingClientRect();
        const href = link.href;

        if (!href || !rect.width || !rect.height) return;

        const x = PDF_MARGIN_MM +
            ((rect.left - rootRect.left) * scaleX);

        const y = PDF_MARGIN_MM +
            ((rect.top - rootRect.top) * scaleY);

        const width = rect.width * scaleX;
        const height = rect.height * scaleY;

        pdf.link(x, y, width, height, { url: href });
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

    // Work on a clone so the visible preview is not changed.
    const clone = resume.cloneNode(true);

    clone.removeAttribute("id");

    clone.style.width = "794px";
    clone.style.maxWidth = "none";
    clone.style.height = "auto";
    clone.style.margin = "0";
    clone.style.padding = "0";
    clone.style.transform = "none";
    clone.style.zoom = "1";
    clone.style.position = "fixed";
    clone.style.left = "-100000px";
    clone.style.top = "0";
    clone.style.background = "#ffffff";
    clone.style.overflow = "visible";

    document.body.appendChild(clone);

    try {
        makeContactLinks(clone);

        await waitForImages(clone);
        await waitForLayout();

        const canvas = await html2canvas(clone, {
            scale: 2,
            useCORS: true,
            allowTaint: false,
            backgroundColor: "#ffffff",
            logging: false,
            windowWidth: 794
        });

        const imageData = canvas.toDataURL("image/jpeg", 0.98);

        const pdf = new jsPDF({
            orientation: "portrait",
            unit: "mm",
            format: "a4",
            compress: true
        });

        const availableWidth = A4_WIDTH_MM - PDF_MARGIN_MM * 2;
        const availableHeight = A4_HEIGHT_MM - PDF_MARGIN_MM * 2;

        // Fit the complete resume inside one A4 page.
        const scale = Math.min(
            availableWidth / canvas.width,
            availableHeight / canvas.height
        );

        const imageWidth = canvas.width * scale;
        const imageHeight = canvas.height * scale;

        const x = (A4_WIDTH_MM - imageWidth) / 2;
        const y = PDF_MARGIN_MM;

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

        // Add clickable annotations for links in the original preview.
        const originalRect = resume.getBoundingClientRect();

        const scaleX = imageWidth / originalRect.width;
        const scaleY = imageHeight / originalRect.height;

        addLinkAnnotations(pdf, resume, scaleX, scaleY);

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

    setTimeout(() => URL.revokeObjectURL(fileUrl), 1000);

    return blob;
};
