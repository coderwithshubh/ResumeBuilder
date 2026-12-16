
import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { dummyResumeData } from '../assets/assets'

import {
    downloadResumeAsPDF,
    generateResumePDF
} from '../utils/resumePdf'

import {
    ArrowLeftIcon,
    Briefcase,
    ChevronLeft,
    ChevronRight,
    DownloadIcon,
    EyeIcon,
    EyeOffIcon,
    FileText,
    FolderIcon,
    GraduationCap,
    Share2Icon,
    Sparkles,
    User,
    Award,
    Languages
} from 'lucide-react'

import PersonalInfoForm from "../components/PersonalInfoForm"
import ResumePreview from '../components/ResumePreview'
import TemplateSelector from '../components/TemplateSelector'
import ColorPicker from '../components/ColorPicker'
import ProfessionalSummaryForm from '../components/ProfessionalSummaryForm'
import ExperienceForm from '../components/ExperienceForm'
import EducationForm from '../components/EducationForm'
import ProjectForm from '../components/ProjectForm'
import SkillsForm from '../components/SkillsForm'
import CertificationsForm from "../components/CertificationsForm"
import LanguagesForm from "../components/LanguagesForm"

import { useSelector } from 'react-redux'
import api from "../configs/api"
import toast from "react-hot-toast"


/* ----------------------------------
   Normalize Old and New Skills
---------------------------------- */

const normalizeSkill = (skill) => {
    if (typeof skill === "string") {
        const value = skill.trim()

        if (!value) return null

        const separatorIndex = value.indexOf(":")

        if (separatorIndex > 0) {
            const category = value
                .slice(0, separatorIndex)
                .replace(/[-\s]+$/, "")
                .trim()

            const itemsText = value
                .slice(separatorIndex + 1)
                .replace(/^[-\s]+/, "")
                .trim()

            if (category && itemsText) {
                return {
                    category,
                    items: itemsText
                        .split(",")
                        .map(item => item.trim())
                        .filter(Boolean)
                }
            }
        }

        return {
            category: "",
            items: [value]
        }
    }

    if (skill && typeof skill === "object") {
        const category =
            skill.category ||
            skill.name ||
            skill.title ||
            ""

        const rawItems =
            skill.items ??
            skill.skills ??
            skill.value ??
            ""

        const items = Array.isArray(rawItems)
            ? rawItems
                .map(item => String(item).trim())
                .filter(Boolean)
            : typeof rawItems === "string"
                ? rawItems
                    .split(",")
                    .map(item => item.trim())
                    .filter(Boolean)
                : []

        if (
            items.length === 0 &&
            typeof skill.text === "string" &&
            skill.text.trim()
        ) {
            items.push(skill.text.trim())
        }

        return items.length || category
            ? { ...skill, category, items }
            : null
    }

    return null
}


/* ----------------------------------
   Normalize Certifications
---------------------------------- */

const normalizeCertification = (certification) => {
    if (typeof certification === "string") {
        return {
            name: certification,
            issuer: "",
            year: ""
        }
    }

    if (certification && typeof certification === "object") {
        return {
            ...certification,
            name: certification.name || "",
            issuer: certification.issuer || "",
            year: certification.year || ""
        }
    }

    return null
}


/* ----------------------------------
   Normalize Languages
---------------------------------- */

const normalizeLanguage = (language) => {
    if (typeof language === "string") {
        return language.trim()
    }

    if (language && typeof language === "object") {
        return language.name || ""
    }

    return ""
}


/* ----------------------------------
   Normalize Resume Data
---------------------------------- */

const normalizeResumeData = (resume = {}) => {
    const safeResume =
        resume && typeof resume === "object"
            ? resume
            : {}

    const oldPersonalInfo =
        safeResume.personal_info &&
        typeof safeResume.personal_info === "object"
            ? safeResume.personal_info
            : {}

    const parseBoolean = (value) => {
        if (typeof value === "string") {
            return value.toLowerCase() === "true"
        }

        return value === true
    }

    return {
        ...safeResume,

        personal_info: {
            full_name: "",
            email: "",
            phone: "",
            location: "",
            profession: "",
            linkedin: "",

            ...oldPersonalInfo,

            github:
                oldPersonalInfo.github ||
                oldPersonalInfo.website ||
                "",

            portfolio:
                oldPersonalInfo.portfolio || ""
        },

        professional_summary:
            safeResume.professional_summary || "",

        experience: Array.isArray(safeResume.experience)
            ? safeResume.experience
            : [],

        education: Array.isArray(safeResume.education)
            ? safeResume.education
            : [],

        project: Array.isArray(safeResume.project)
            ? safeResume.project
            : [],

        skills: Array.isArray(safeResume.skills)
            ? safeResume.skills
                .map(normalizeSkill)
                .filter(Boolean)
            : [],

        certifications: Array.isArray(safeResume.certifications)
            ? safeResume.certifications
                .map(normalizeCertification)
                .filter(Boolean)
            : [],

        languages: Array.isArray(safeResume.languages)
            ? safeResume.languages
                .map(normalizeLanguage)
                .filter(Boolean)
            : [],

        customSections: Array.isArray(safeResume.customSections)
            ? safeResume.customSections
            : [],

        sectionOrder: Array.isArray(safeResume.sectionOrder)
            ? safeResume.sectionOrder
            : [
                "summary",
                "skills",
                "experience",
                "projects",
                "education",
                "certifications",
                "languages"
            ],

        template: safeResume.template || "classic",

        accent_color: safeResume.accent_color || "#3B82F6",

        public: parseBoolean(safeResume.public)
    }
}


/* ----------------------------------
   Resume Builder Component
---------------------------------- */

const ResumeBuilder = () => {

    const { resumeId } = useParams()

    const { token } = useSelector(
        state => state.auth
    )


    // Main Resume Data

    const [resumeData, setResumeData] = useState(() => {

        const existingResume = dummyResumeData.find(
            resume => resume._id === resumeId
        )

        return normalizeResumeData(
            existingResume || {
                _id: resumeId || '',
                title: '',
                personal_info: {},
                professional_summary: '',
                experience: [],
                education: [],
                project: [],
                skills: [],
                certifications: [],
                languages: [],
                customSections: [],
                sectionOrder: [
                    "summary",
                    "skills",
                    "experience",
                    "projects",
                    "education",
                    "certifications",
                    "languages"
                ],
                template: "classic",
                accent_color: "#3B82F6",
                public: false
            }
        )
    })


    // Editor States

    const [activeSectionIndex, setActiveSectionIndex] = useState(0)
    const [removeBackground, setRemoveBackground] = useState(false)
    const [isSaving, setIsSaving] = useState(false)
    const [isDownloading, setIsDownloading] = useState(false)
    const [isChangingVisibility, setIsChangingVisibility] = useState(false)


    // PDF Download Settings

    const [showDownloadOptions, setShowDownloadOptions] = useState(false)
    const [pdfLayout, setPdfLayout] = useState("multiple")


    /* ----------------------------------
       Load Existing Resume
    ---------------------------------- */

    useEffect(() => {

        if (!token || !resumeId) return

        let isMounted = true

        const loadExistingResume = async () => {

            try {

                const { data } = await api.get(
                    `/api/resumes/get/${resumeId}`,
                    {
                        headers: {
                            Authorization: token
                        }
                    }
                )

                if (!isMounted) return

                if (data.resume) {

                    const normalizedData = normalizeResumeData(
                        data.resume
                    )

                    setResumeData(normalizedData)

                    document.title =
                        data.resume.title || "Resume Builder"
                }

            } catch (error) {

                if (isMounted) {

                    console.error(
                        "Error loading resume:",
                        error
                    )

                    toast.error("Unable to load resume")
                }
            }
        }

        loadExistingResume()

        return () => {
            isMounted = false
        }

    }, [token, resumeId])


    /* ----------------------------------
       Editor Sections
    ---------------------------------- */

    const sections = [
        {
            id: "personal",
            name: "Personal Info",
            icon: User
        },
        {
            id: "summary",
            name: "Summary",
            icon: FileText
        },
        {
            id: "experience",
            name: "Experience",
            icon: Briefcase
        },
        {
            id: "education",
            name: "Education",
            icon: GraduationCap
        },
        {
            id: "projects",
            name: "Projects",
            icon: FolderIcon
        },
        {
            id: "skills",
            name: "Skills",
            icon: Sparkles
        },
        {
            id: "certifications",
            name: "Certifications",
            icon: Award
        },
        {
            id: "languages",
            name: "Languages",
            icon: Languages
        }
    ]

    const activeSection = sections[activeSectionIndex]


    /* ----------------------------------
       Update Resume Data
    ---------------------------------- */

    const updateResumeData = (field, value) => {

        setResumeData(prev => ({
            ...prev,
            [field]: value
        }))

    }


    /* ----------------------------------
       Change Resume Visibility
    ---------------------------------- */

    const changeResumeVisibility = async () => {

        if (isChangingVisibility) return

        if (!token || !resumeId) {
            toast.error("Resume authentication details are missing")
            return
        }

        setIsChangingVisibility(true)

        try {

            const nextVisibility = !resumeData.public

            const formData = new FormData()

            formData.append("resumeId", resumeId)

            formData.append(
                "resumeData",
                JSON.stringify({
                    public: nextVisibility
                })
            )

            const { data } = await api.put(
                '/api/resumes/update',
                formData,
                {
                    headers: {
                        Authorization: token
                    }
                }
            )

            setResumeData(prev => ({
                ...prev,
                public: nextVisibility
            }))

            toast.success(
                data.message || "Resume visibility updated"
            )

        } catch (error) {

            console.error(
                "Error changing resume visibility:",
                error
            )

            toast.error("Unable to change resume visibility")

        } finally {

            setIsChangingVisibility(false)

        }
    }


    /* ----------------------------------
       Share Actual PDF File
    ---------------------------------- */

    const handleShare = async () => {

        if (isDownloading) return

        setIsDownloading(true)

        try {

            // Generate actual PDF using multiple-page layout

            const pdfBlob = await generateResumePDF({
                layout: "multiple"
            })

            const file = new File(
                [pdfBlob],
                "My_Resume.pdf",
                {
                    type: "application/pdf"
                }
            )

            // Check browser support for file sharing

            const canShareFile =
                navigator.share &&
                navigator.canShare &&
                navigator.canShare({
                    files: [file]
                })

            if (canShareFile) {

                await navigator.share({
                    files: [file],
                    title: "My Resume",
                    text: "Please find my resume attached."
                })

                toast.success("Resume shared successfully")

            } else {

                // Fallback: Download PDF for manual attachment

                const fileUrl = URL.createObjectURL(pdfBlob)

                const link = document.createElement("a")

                link.href = fileUrl
                link.download = "My_Resume.pdf"

                document.body.appendChild(link)
                link.click()
                link.remove()

                setTimeout(() => {
                    URL.revokeObjectURL(fileUrl)
                }, 1000)

                toast.success(
                    "PDF downloaded. Attach it manually in WhatsApp."
                )
            }

        } catch (error) {

            if (error.name !== "AbortError") {

                console.error(
                    "PDF share error:",
                    error
                )

                toast.error("Unable to share resume PDF")
            }

        } finally {

            setIsDownloading(false)

        }
    }


    /* ----------------------------------
       Download Resume
    ---------------------------------- */

    const downloadResume = async () => {

        if (isDownloading) return

        setIsDownloading(true)

        try {

            await downloadResumeAsPDF({
                layout: pdfLayout
            })

            toast.success("Resume PDF downloaded successfully")

            setShowDownloadOptions(false)

        } catch (error) {

            console.error(
                "Download error:",
                error
            )

            toast.error(
                "Unable to generate PDF. Please try again."
            )

        } finally {

            setIsDownloading(false)

        }
    }


    /* ----------------------------------
       Save Resume
    ---------------------------------- */

    const saveResume = async () => {

        if (!token || !resumeId) {
            throw new Error(
                "Resume ID or authentication token is missing"
            )
        }

        try {

            const updatedResumeData = {
                ...resumeData,

                personal_info: {
                    ...(resumeData.personal_info || {})
                },

                certifications: Array.isArray(resumeData.certifications)
                    ? resumeData.certifications
                    : [],

                languages: Array.isArray(resumeData.languages)
                    ? resumeData.languages
                    : []
            }

            // Upload image separately from JSON

            const image = resumeData.personal_info?.image

            const isImageFile =
                typeof File !== "undefined" &&
                image instanceof File

            if (isImageFile) {
                delete updatedResumeData.personal_info.image
            }

            const formData = new FormData()

            formData.append(
                "resumeId",
                resumeId
            )

            formData.append(
                "resumeData",
                JSON.stringify(updatedResumeData)
            )

            if (removeBackground) {

                formData.append(
                    "removeBackground",
                    "yes"
                )

            }

            if (isImageFile) {

                formData.append(
                    "image",
                    image
                )

            }

            const { data } = await api.put(
                '/api/resumes/update',
                formData,
                {
                    headers: {
                        Authorization: token
                    }
                }
            )

            if (data.resume) {

                setResumeData(
                    normalizeResumeData(data.resume)
                )

            }

            return data

        } catch (error) {

            console.error(
                "Error saving resume:",
                error
            )

            throw error

        }
    }


    /* ----------------------------------
       Handle Save Button
    ---------------------------------- */

    const handleSaveResume = async () => {

        if (isSaving) return

        setIsSaving(true)

        try {

            await toast.promise(
                saveResume(),
                {
                    loading: "Saving resume...",
                    success: "Resume saved successfully!",
                    error: "Unable to save resume. Please try again."
                }
            )

        } catch (error) {

            console.error("Save action failed:", error)

        } finally {

            setIsSaving(false)

        }
    }


    /* ----------------------------------
       Previous / Next Section
    ---------------------------------- */

    const goToPreviousSection = () => {

        setActiveSectionIndex(prev =>
            Math.max(prev - 1, 0)
        )

    }

    const goToNextSection = () => {

        setActiveSectionIndex(prev =>
            Math.min(
                prev + 1,
                sections.length - 1
            )
        )

    }


    /* ----------------------------------
       UI
    ---------------------------------- */

    return (

        <div>

            {/* Back to Dashboard */}

            <div className="max-w-7xl mx-auto px-4 py-6">

                <Link
                    to="/app"
                    className="inline-flex gap-2 items-center text-slate-500 hover:text-slate-700 transition-all"
                >
                    <ArrowLeftIcon className="size-4" />
                    Back to Dashboard
                </Link>

            </div>


            <div className="max-w-7xl mx-auto px-4 pb-8">

                <div className="grid lg:grid-cols-12 gap-8">


                    {/* LEFT PANEL - RESUME EDITOR */}

                    <div className="relative lg:col-span-5 rounded-lg overflow-hidden">

                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 pt-1">


                            {/* Progress Bar */}

                            <hr className="absolute top-0 left-0 right-0 border-2 border-gray-200" />

                            <hr
                                className="absolute top-0 left-0 h-1 bg-gradient-to-r from-green-500 to-green-600 border-none transition-all duration-500"
                                style={{
                                    width: `${activeSectionIndex * 100 / (sections.length - 1)}%`
                                }}
                            />


                            {/* Template and Color Selection */}

                            <div className="flex justify-between items-center mb-6 border-b border-gray-300 py-1">

                                <div className="flex items-center gap-2">

                                    <TemplateSelector
                                        selectedTemplate={resumeData.template}
                                        onChange={(template) =>
                                            updateResumeData(
                                                "template",
                                                template
                                            )
                                        }
                                    />

                                    <ColorPicker
                                        selectedColor={resumeData.accent_color}
                                        onChange={(color) =>
                                            updateResumeData(
                                                "accent_color",
                                                color
                                            )
                                        }
                                    />

                                </div>


                                {/* Previous / Next */}

                                <div className="flex items-center">

                                    {activeSectionIndex !== 0 && (

                                        <button
                                            type="button"
                                            onClick={goToPreviousSection}
                                            className="flex items-center gap-1 p-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all"
                                        >
                                            <ChevronLeft className="size-4" />
                                            Previous
                                        </button>

                                    )}

                                    <button
                                        type="button"
                                        onClick={goToNextSection}
                                        disabled={
                                            activeSectionIndex === sections.length - 1
                                        }
                                        className="flex items-center gap-1 p-3 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                                    >
                                        Next
                                        <ChevronRight className="size-4" />
                                    </button>

                                </div>

                            </div>


                            {/* SECTION NAVIGATION */}

                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-6">

                                {sections.map((section, index) => {

                                    const Icon = section.icon

                                    const isActive =
                                        activeSectionIndex === index

                                    return (

                                        <button
                                            key={section.id}
                                            type="button"
                                            onClick={() =>
                                                setActiveSectionIndex(index)
                                            }
                                            className={`flex items-center justify-center gap-2 px-2 py-3 rounded-lg text-xs font-medium transition-all ${
                                                isActive
                                                    ? "bg-blue-600 text-white shadow-sm"
                                                    : "bg-gray-50 text-gray-600 hover:bg-gray-100"
                                            }`}
                                        >

                                            <Icon className="size-4 shrink-0" />

                                            <span className="truncate">
                                                {section.name}
                                            </span>

                                        </button>

                                    )

                                })}

                            </div>


                            {/* ACTIVE FORM */}

                            <div className="space-y-6">


                                {/* Personal Information */}

                                {activeSection.id === "personal" && (

                                    <PersonalInfoForm
                                        data={resumeData.personal_info}
                                        onChange={(data) =>
                                            updateResumeData(
                                                "personal_info",
                                                data
                                            )
                                        }
                                        removeBackground={removeBackground}
                                        setRemoveBackground={setRemoveBackground}
                                    />

                                )}


                                {/* Professional Summary */}

                                {activeSection.id === "summary" && (

                                    <ProfessionalSummaryForm
                                        data={resumeData.professional_summary}
                                        onChange={(data) =>
                                            updateResumeData(
                                                "professional_summary",
                                                data
                                            )
                                        }
                                        setResumeData={setResumeData}
                                    />

                                )}


                                {/* Work Experience */}

                                {activeSection.id === "experience" && (

                                    <ExperienceForm
                                        data={resumeData.experience}
                                        onChange={(data) =>
                                            updateResumeData(
                                                "experience",
                                                data
                                            )
                                        }
                                    />

                                )}


                                {/* Education */}

                                {activeSection.id === "education" && (

                                    <EducationForm
                                        data={resumeData.education}
                                        onChange={(data) =>
                                            updateResumeData(
                                                "education",
                                                data
                                            )
                                        }
                                    />

                                )}


                                {/* Projects */}

                                {activeSection.id === "projects" && (

                                    <ProjectForm
                                        data={resumeData.project}
                                        onChange={(data) =>
                                            updateResumeData(
                                                "project",
                                                data
                                            )
                                        }
                                    />

                                )}


                                {/* Skills */}

                                {activeSection.id === "skills" && (

                                    <SkillsForm
                                        data={resumeData.skills}
                                        onChange={(data) =>
                                            updateResumeData(
                                                "skills",
                                                data
                                            )
                                        }
                                    />

                                )}


                                {/* Certifications */}

                                {activeSection.id === "certifications" && (

                                    <CertificationsForm
                                        data={resumeData.certifications}
                                        onChange={(data) =>
                                            updateResumeData(
                                                "certifications",
                                                data
                                            )
                                        }
                                    />

                                )}


                                {/* Languages */}

                                {activeSection.id === "languages" && (

                                    <LanguagesForm
                                        data={resumeData.languages}
                                        onChange={(data) =>
                                            updateResumeData(
                                                "languages",
                                                data
                                            )
                                        }
                                    />

                                )}

                            </div>


                            {/* SAVE BUTTON */}

                            <button
                                type="button"
                                onClick={handleSaveResume}
                                disabled={isSaving}
                                className="bg-gradient-to-br from-green-100 to-green-200 ring-green-300 text-green-600 ring hover:ring-green-400 transition-all rounded-md px-6 py-2 mt-6 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isSaving
                                    ? "Saving..."
                                    : "Save Changes"
                                }
                            </button>

                        </div>

                    </div>


                    {/* RIGHT PANEL - RESUME PREVIEW */}

                    <div className="lg:col-span-7 max-lg:mt-6">

                        <div className="relative w-full">


                            {/* Preview Actions */}

                            <div className="absolute bottom-3 left-0 right-0 flex items-center justify-end gap-2 z-10">


                                {/* Share Actual PDF */}

                                {resumeData.public && (

                                    <button
                                        type="button"
                                        onClick={handleShare}
                                        disabled={isDownloading}
                                        className="flex items-center p-2 px-4 gap-2 text-xs bg-gradient-to-br from-blue-100 to-blue-200 text-blue-600 rounded-lg ring-blue-300 hover:ring transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                    >

                                        <Share2Icon className="size-4" />

                                        {isDownloading
                                            ? "Preparing..."
                                            : "Share PDF"
                                        }

                                    </button>

                                )}


                                {/* Public / Private */}

                                <button
                                    type="button"
                                    onClick={changeResumeVisibility}
                                    disabled={isChangingVisibility}
                                    className="flex items-center p-2 px-4 gap-2 text-xs bg-gradient-to-br from-purple-100 to-purple-200 text-purple-600 ring-purple-300 rounded-lg hover:ring transition-colors disabled:opacity-50"
                                >

                                    {resumeData.public
                                        ? <EyeIcon className="size-4" />
                                        : <EyeOffIcon className="size-4" />
                                    }

                                    {isChangingVisibility
                                        ? "Updating..."
                                        : resumeData.public
                                            ? "Public"
                                            : "Private"
                                    }

                                </button>


                                {/* Download */}

                                <button
                                    type="button"
                                    onClick={() => setShowDownloadOptions(true)}
                                    disabled={isDownloading}
                                    className="flex items-center gap-2 px-6 py-2 text-xs bg-gradient-to-br from-green-100 to-green-200 text-green-600 rounded-lg ring-green-300 hover:ring transition-colors disabled:opacity-50"
                                >

                                    <DownloadIcon className="size-4" />

                                    {isDownloading
                                        ? "Preparing..."
                                        : "Download"
                                    }

                                </button>

                            </div>

                        </div>


                        {/* PDF DOWNLOAD SETTINGS MODAL */}

                        {showDownloadOptions && (

                            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                                <div
                                    role="dialog"
                                    aria-modal="true"
                                    aria-labelledby="pdf-download-title"
                                    className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl"
                                >

                                    {/* Modal Header */}

                                    <div className="mb-5 flex items-center justify-between">

                                        <h2
                                            id="pdf-download-title"
                                            className="text-xl font-semibold text-gray-800"
                                        >
                                            Download Resume
                                        </h2>

                                        <button
                                            type="button"
                                            onClick={() => setShowDownloadOptions(false)}
                                            disabled={isDownloading}
                                            aria-label="Close download settings"
                                            className="text-gray-500 hover:text-gray-800 disabled:opacity-50"
                                        >
                                            ✕
                                        </button>

                                    </div>


                                    <p className="mb-5 text-sm text-gray-500">
                                        Select your preferred PDF layout.
                                    </p>


                                    {/* Multiple Pages Option */}

                                    <label
                                        className={`mb-3 flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                                            pdfLayout === "multiple"
                                                ? "border-green-500 bg-green-50"
                                                : "border-gray-200"
                                        }`}
                                    >

                                        <input
                                            type="radio"
                                            name="pdfLayout"
                                            value="multiple"
                                            checked={pdfLayout === "multiple"}
                                            onChange={() => setPdfLayout("multiple")}
                                            className="mt-1 accent-green-600"
                                        />

                                        <div>

                                            <p className="font-semibold text-gray-800">
                                                Multiple Pages

                                                <span className="ml-2 text-xs text-green-600">
                                                    Recommended
                                                </span>
                                            </p>

                                            <p className="mt-1 text-sm text-gray-500">
                                                Preserve the original resume size, font, icons and spacing. Continue onto additional A4 pages when required.
                                            </p>

                                        </div>

                                    </label>


                                    {/* Single Page Option */}

                                    <label
                                        className={`flex cursor-pointer items-start gap-3 rounded-lg border p-4 ${
                                            pdfLayout === "single"
                                                ? "border-blue-500 bg-blue-50"
                                                : "border-gray-200"
                                        }`}
                                    >

                                        <input
                                            type="radio"
                                            name="pdfLayout"
                                            value="single"
                                            checked={pdfLayout === "single"}
                                            onChange={() => setPdfLayout("single")}
                                            className="mt-1 accent-blue-600"
                                        />

                                        <div>

                                            <p className="font-semibold text-gray-800">
                                                Fit on One Page
                                            </p>

                                            <p className="mt-1 text-sm text-gray-500">
                                                Fit the entire resume onto one A4 page. Text may become smaller.
                                            </p>

                                        </div>

                                    </label>


                                    {/* Modal Footer */}

                                    <div className="mt-6 flex justify-end gap-3">

                                        <button
                                            type="button"
                                            onClick={() => setShowDownloadOptions(false)}
                                            disabled={isDownloading}
                                            className="rounded-lg border px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            type="button"
                                            onClick={downloadResume}
                                            disabled={isDownloading}
                                            className="rounded-lg bg-green-600 px-5 py-2 text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50"
                                        >
                                            {isDownloading
                                                ? "Generating PDF..."
                                                : "Download PDF"
                                            }
                                        </button>

                                    </div>

                                </div>

                            </div>

                        )}


                        {/* Resume Preview */}

                        <ResumePreview
                            data={resumeData}
                            template={resumeData.template}
                            accentColor={resumeData.accent_color}
                        />

                    </div>

                </div>

            </div>

        </div>

    )
}

export default ResumeBuilder
