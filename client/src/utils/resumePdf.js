
const A4_WIDTH_PX = 794
const A4_HEIGHT_PX = 1123

// Avoid excessively small or excessively large resumes
const MIN_SCALE = 0.72
const MAX_SCALE = 1.18

const SAFETY_SPACE = 24

const waitForLayout = () => {
    return new Promise(resolve => {
        requestAnimationFrame(() => {
            requestAnimationFrame(resolve)
        })
    })
}

export const downloadResumeAsPDF = async () => {

    const resume = document.getElementById("resume-preview")

    if (!resume) {
        throw new Error("Resume preview not found")
    }

    const originalStyle = resume.getAttribute("style")

    const restoreStyle = () => {
        if (originalStyle === null) {
            resume.removeAttribute("style")
        } else {
            resume.setAttribute("style", originalStyle)
        }
    }

    try {

        // Wait for fonts
        if (document.fonts?.ready) {
            await document.fonts.ready
        }

        // Wait for images
        const images = Array.from(resume.querySelectorAll("img"))

        await Promise.all(
            images.map(img => {

                if (img.complete) {
                    return Promise.resolve()
                }

                return new Promise(resolve => {
                    img.addEventListener("load", resolve, { once: true })
                    img.addEventListener("error", resolve, { once: true })
                })
            })
        )

        await waitForLayout()

        // Start with normal A4 width
        resume.style.setProperty(
            "width",
            `${A4_WIDTH_PX}px`,
            "important"
        )

        resume.style.setProperty(
            "max-width",
            "none",
            "important"
        )

        resume.style.setProperty(
            "margin",
            "0",
            "important"
        )

        resume.style.setProperty(
            "zoom",
            "1",
            "important"
        )

        await waitForLayout()

        let scale = 1

        // Measure and calculate scale
        for (let attempt = 0; attempt < 10; attempt++) {

            const adjustedWidth = A4_WIDTH_PX / scale

            resume.style.setProperty(
                "width",
                `${adjustedWidth}px`,
                "important"
            )

            resume.style.setProperty(
                "zoom",
                "1",
                "important"
            )

            await waitForLayout()

            const contentHeight = Math.max(
                resume.scrollHeight,
                resume.getBoundingClientRect().height
            )

            if (!contentHeight) {
                throw new Error("Unable to measure resume content")
            }

            const availableHeight = A4_HEIGHT_PX - SAFETY_SPACE

            const calculatedScale = availableHeight / contentHeight

            const nextScale = Math.min(
                MAX_SCALE,
                Math.max(MIN_SCALE, calculatedScale)
            )

            if (Math.abs(nextScale - scale) < 0.002) {
                scale = nextScale
                break
            }

            scale = nextScale
        }

        // Apply final calculated dimensions
        resume.style.setProperty(
            "width",
            `${A4_WIDTH_PX / scale}px`,
            "important"
        )

        resume.style.setProperty(
            "zoom",
            String(scale),
            "important"
        )

        await waitForLayout()

        // Restore preview when print dialog closes
        const handleAfterPrint = () => {
            restoreStyle()
            window.removeEventListener("afterprint", handleAfterPrint)
        }

        window.addEventListener("afterprint", handleAfterPrint)

        window.print()

        // Fallback restoration
        restoreStyle()

    } catch (error) {

        restoreStyle()

        console.error("PDF generation error:", error)

        throw error
    }
}
