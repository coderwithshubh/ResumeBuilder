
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
                // A broken optional image should not block PDF printing.
            }
        }
    }));
};

export const downloadResumeAsPDF = async () => {
    const resume = document.getElementById("resume-preview");

    if (!resume) {
        throw new Error(
            "Resume preview not found. Please open the resume preview and try again."
        );
    }

    if (document.body.classList.contains("resume-printing")) {
        throw new Error("Resume PDF export is already in progress.");
    }

    const changedClasses = [];
    let restored = false;

    const addClass = (element, className) => {
        if (!element.classList.contains(className)) {
            element.classList.add(className);
            changedClasses.push({ element, className });
        }
    };

    const restorePrintLayout = () => {
        if (restored) return;
        restored = true;

        changedClasses.reverse().forEach(({ element, className }) => {
            element.classList.remove(className);
        });

        changedClasses.length = 0;

        document.body.classList.remove("resume-printing");
        window.removeEventListener("afterprint", restorePrintLayout);
    };

    try {
        if (document.fonts?.ready) {
            await document.fonts.ready;
        }

        await waitForImages(resume);
        await waitForLayout();

        let current = resume;

        while (current && current !== document.body) {
            const parent = current.parentElement;
            if (!parent) break;

            Array.from(parent.children).forEach(child => {
                if (child !== current) {
                    addClass(child, "resume-print-hidden");
                }
            });

            if (parent !== document.body) {
                addClass(parent, "resume-print-ancestor");
            }

            current = parent;
        }

        document.body.classList.add("resume-printing");
        await waitForLayout();

        window.addEventListener(
            "afterprint",
            restorePrintLayout,
            { once: true }
        );

        window.print();

        restorePrintLayout();

    } catch (error) {
        restorePrintLayout();

        console.error("Resume PDF export error:", error);
        throw error;
    }
};
