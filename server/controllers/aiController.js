
import Resume from "../models/Resume.js";
import ai from "../configs/ai.js";

// ==========================================
// COMMON HELPER FUNCTIONS
// ==========================================

const sleep = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms));

const isRetryableError = (error) => {
    const retryableStatuses = [
        408,
        429,
        500,
        502,
        503,
        504
    ];

    const retryableNetworkErrors = [
        "ECONNRESET",
        "ETIMEDOUT",
        "ECONNABORTED",
        "EAI_AGAIN"
    ];

    const status = error.status || error.statusCode;

    return (
        retryableStatuses.includes(status) ||
        retryableNetworkErrors.includes(error.code)
    );
};

// ==========================================
// COMMON AI RESPONSE FUNCTION
// PRIMARY MODEL + AUTOMATIC BACKUP MODEL
// ==========================================

const getAIResponse = async (messages, jsonMode = false) => {
    const primaryModel = process.env.OPENAI_MODEL
        ?.trim()
        .replace(/^["']|["']$/g, "");

    const backupModel = process.env.OPENAI_BACKUP_MODEL
        ?.trim()
        .replace(/^["']|["']$/g, "");

    if (!primaryModel) {
        throw new Error(
            "OPENAI_MODEL environment variable is missing"
        );
    }

    if (!backupModel) {
        throw new Error(
            "OPENAI_BACKUP_MODEL environment variable is missing"
        );
    }

    if (primaryModel === backupModel) {
        throw new Error(
            "Primary and backup AI models must be different"
        );
    }

    console.log("======================================");
    console.log("AI REQUEST STARTED");
    console.log("Primary Model:", primaryModel);
    console.log("Backup Model:", backupModel);
    console.log("AI Base URL:", process.env.OPENAI_BASE_URL);
    console.log("======================================");

    const requestOptions = {
        messages,
        ...(jsonMode && {
            response_format: {
                type: "json_object"
            }
        })
    };

    const models = [
        {
            name: primaryModel,
            attempts: 2
        },
        {
            name: backupModel,
            attempts: 2
        }
    ];

    let lastError = null;

    // Try primary model first, then backup model.
    for (const modelConfig of models) {

        for (
            let attempt = 1;
            attempt <= modelConfig.attempts;
            attempt++
        ) {
            try {
                console.log(
                    `AI Request: Model=${modelConfig.name}, Attempt=${attempt}`
                );

                const response = await ai.chat.completions.create({
                    model: modelConfig.name,
                    ...requestOptions
                });

                const content =
                    response.choices?.[0]?.message?.content;

                if (
                    !content ||
                    typeof content !== "string"
                ) {
                    throw new Error(
                        "AI returned an empty or invalid response"
                    );
                }

                console.log("======================================");
                console.log(
                    "AI RESPONSE SUCCESSFUL"
                );
                console.log(
                    "Successful Model:",
                    modelConfig.name
                );
                console.log("======================================");

                return content.trim();

            } catch (error) {

                lastError = error;

                console.error("========== AI MODEL ERROR ==========");

                console.error("Model:", modelConfig.name);
                console.error("Attempt:", attempt);
                console.error("Status:", error.status);
                console.error("Code:", error.code);
                console.error("Message:", error.message);

                console.error("====================================");

                // Do not retry permanent errors.
                if (!isRetryableError(error)) {
                    console.error(
                        "Non-retryable error. Stopping AI requests."
                    );

                    throw error;
                }

                // Retry the same model if attempts remain.
                if (attempt < modelConfig.attempts) {

                    const delay =
                        1000 * (2 ** (attempt - 1));

                    const jitter =
                        Math.floor(Math.random() * 500);

                    const waitTime = delay + jitter;

                    console.warn(
                        `Retrying ${modelConfig.name} in ${waitTime}ms`
                    );

                    await sleep(waitTime);
                }
            }
        }

        console.warn(
            `${modelConfig.name} failed after ${modelConfig.attempts} attempts.`
        );

        // Continue to the next model.
        if (modelConfig.name === primaryModel) {
            console.warn(
                `Switching to backup model: ${backupModel}`
            );
        }
    }

    console.error("======================================");
    console.error("ALL CONFIGURED AI MODELS FAILED");
    console.error("======================================");

    throw lastError || new Error(
        "All AI models are currently unavailable. Please try again later."
    );
};


// ==========================================
// JSON PARSING FUNCTION
// ==========================================

const parseAIJson = (content) => {
    try {
        const cleanedContent = content
            .replace(/^```(?:json)?\s*/i, "")
            .replace(/\s*```$/, "")
            .trim();

        const parsed = JSON.parse(cleanedContent);

        if (
            !parsed ||
            typeof parsed !== "object" ||
            Array.isArray(parsed)
        ) {
            throw new Error(
                "Invalid JSON object returned by AI"
            );
        }

        return parsed;

    } catch (error) {
        console.error(
            "AI JSON Parsing Error:",
            error.message
        );

        throw new Error(
            "Unable to parse resume information returned by AI"
        );
    }
};


// ==========================================
// COMMON ERROR RESPONSE
// ==========================================

const handleAIError = (res, error, operation) => {

    console.error(`${operation} Error:`, {
        message: error.message,
        status: error.status,
        code: error.code,
        details: error.error
    });

    const status =
        Number.isInteger(error.status) &&
        error.status >= 400 &&
        error.status < 600
            ? 502
            : 500;

    const isTemporaryError = isRetryableError(error);

    return res.status(status).json({
        success: false,
        message: isTemporaryError
            ? "AI service is temporarily busy. Please try again in a few moments."
            : error.error?.message ||
              error.message ||
              `${operation} failed`
    });
};


// ==========================================
// POST: /api/ai/enhance-pro-sum
// ENHANCE PROFESSIONAL SUMMARY
// ==========================================

export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (
            typeof userContent !== "string" ||
            !userContent.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Professional summary is required"
            });
        }

        const enhancedContent = await getAIResponse([
            {
                role: "system",
                content: `You are an expert resume writer.

                Improve the professional summary in 1-2 sentences.
                Highlight relevant skills, experience, and career objectives.
                Make it compelling and ATS-friendly.
                Return only the improved text.`
            },
            {
                role: "user",
                content: userContent.trim()
            }
        ]);

        return res.status(200).json({
            success: true,
            enhancedContent
        });

    } catch (error) {
        return handleAIError(
            res,
            error,
            "Professional Summary Enhancement"
        );
    }
};


// ==========================================
// POST: /api/ai/enhance-job-desc
// ENHANCE JOB DESCRIPTION
// ==========================================

export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (
            typeof userContent !== "string" ||
            !userContent.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Job description is required"
            });
        }

        const enhancedContent = await getAIResponse([
            {
                role: "system",
                content: `You are an expert resume writer.

                Improve the job description in 1-2 sentences.
                Highlight key responsibilities and achievements.
                Use action verbs and quantifiable results where possible.
                Make it ATS-friendly.
                Return only the improved text.`
            },
            {
                role: "user",
                content: userContent.trim()
            }
        ]);

        return res.status(200).json({
            success: true,
            enhancedContent
        });

    } catch (error) {
        return handleAIError(
            res,
            error,
            "Job Description Enhancement"
        );
    }
};


// ==========================================
// POST: /api/ai/upload-resume
// EXTRACT RESUME INFORMATION
// ==========================================

export const uploadResume = async (req, res) => {
    try {
        const { resumeText, title } = req.body;
        const userId = req.userId;

        // Validate resume text
        if (
            typeof resumeText !== "string" ||
            !resumeText.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Resume text is required"
            });
        }

        // Validate authentication
        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "User authentication required"
            });
        }

        // Validate title
        if (
            title !== undefined &&
            typeof title !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid resume title"
            });
        }

        // System prompt
        const systemPrompt = `
            You are an expert resume data extraction assistant.

            Extract information accurately from the provided resume.
            Do not invent or assume missing information.
            Return only a valid JSON object.
            Do not include Markdown formatting or explanations.
        `;

        // User prompt
        const userPrompt = `
            Extract the information from this resume:

            ${resumeText.trim()}

            Return JSON using exactly this structure:

            {
                "professional_summary": "",
                "skills": [],
                "personal_info": {
                    "image": "",
                    "full_name": "",
                    "profession": "",
                    "email": "",
                    "phone": "",
                    "location": "",
                    "linkedin": "",
                    "website": ""
                },
                "experience": [
                    {
                        "company": "",
                        "position": "",
                        "start_date": "",
                        "end_date": "",
                        "description": "",
                        "is_current": false
                    }
                ],
                "project": [
                    {
                        "name": "",
                        "type": "",
                        "description": ""
                    }
                ],
                "education": [
                    {
                        "institution": "",
                        "degree": "",
                        "field": "",
                        "graduation_date": "",
                        "gpa": ""
                    }
                ]
            }

            Rules:
            - Use empty strings when information is missing.
            - Use empty arrays when no entries are available.
            - Use false for is_current when not specified.
            - Do not add information that is not present in the resume.
            - Keep the exact property names and data types.
        `;

        // Get structured information from Gemini.
        // Primary model and backup model are handled automatically.
        const extractedData = await getAIResponse(
            [
                {
                    role: "system",
                    content: systemPrompt
                },
                {
                    role: "user",
                    content: userPrompt
                }
            ],
            true
        );

        // Parse AI response
        const parsedData = parseAIJson(extractedData);

        // Validate extracted structure
        if (
            typeof parsedData.professional_summary !== "string" ||
            !Array.isArray(parsedData.skills) ||
            !parsedData.personal_info ||
            typeof parsedData.personal_info !== "object" ||
            Array.isArray(parsedData.personal_info) ||
            !Array.isArray(parsedData.experience) ||
            !Array.isArray(parsedData.project) ||
            !Array.isArray(parsedData.education)
        ) {
            throw new Error(
                "AI returned an incomplete or invalid resume structure"
            );
        }

        // Save resume in MongoDB
        const newResume = await Resume.create({
            userId,
            title: title?.trim() || "My Resume",
            professional_summary: parsedData.professional_summary,
            skills: parsedData.skills,
            personal_info: parsedData.personal_info,
            experience: parsedData.experience,
            project: parsedData.project,
            education: parsedData.education
        });

        console.log(
            "Resume created successfully:",
            newResume._id.toString()
        );

        return res.status(201).json({
            success: true,
            message: "Resume uploaded and processed successfully",
            resumeId: newResume._id
        });

    } catch (error) {
        return handleAIError(
            res,
            error,
            "Resume Upload"
        );
    }
};
