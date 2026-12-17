/**
 * ATS-friendly, print-ready PDF export.
 *
 * Uses the browser's native print engine so PDF text remains
 * selectable and searchable instead of being converted to an image.
 *
 * In the print dialog:
 * - Destination: Save as PDF
 * - Paper size: A4
 * - Scale: 100% / Default
 * - Margins: Default
 */

const waitForLayout = () =>
    new Promise((resolve) => {
        requestAnimationFrame(() => {
            requestAnimationFrame(resolve);
        });
    });

const waitForImages = async (root) => {
    const images = Array.from(root.querySelectorAll("img"));

    await Promise.all(
        images.map((image) => {
            if (image.complete) {
                return Promise.resolve();
            }

            return new Promise((resolve) => {
                image.addEventListener("load", resolve, { once: true });
                image.addEventListener("error", resolve, { once: true });
            });
        })
    );
};

export const downloadResumeAsPDF = async () => {
    const resume = document.getElementById("resume-preview");

    if (!resume) {
        throw new Error("Resume preview not found.");
    }

    if (document.fonts?.ready) {
        await document.fonts.ready;
    }

    await waitForImages(resume);
    await waitForLayout();

    window.print();
};