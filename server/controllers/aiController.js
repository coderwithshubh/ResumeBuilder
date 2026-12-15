
import Resume from "../models/Resume.js";
import ai from "../configs/ai.js";

// Common function to get AI response
const getAIResponse = async (messages, jsonMode = false) => {
    // Get and clean model name from .env
    const model = process.env.OPENAI_MODEL
        ?.trim()
        .replace(/^["']|["']$/g, "");

    console.log("AI Model:", JSON.stringify(model));
    console.log("AI Base URL:", process.env.OPENAI_BASE_URL);

    if (!model) {
        throw new Error("OPENAI_MODEL is missing in .env file");
    }

    const response = await ai.chat.completions.create({
        model: model,
        messages: messages,
        ...(jsonMode && {
            response_format: { type: "json_object" }
        })
    });

    const content = response.choices?.[0]?.message?.content;

    if (!content) {
        throw new Error("AI returned an empty response");
    }

    return content;
};


// POST: /api/ai/enhance-pro-sum
// Controller for enhancing professional summary
export const enhanceProfessionalSummary = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent || !userContent.trim()) {
            return res.status(400).json({
                message: "Missing required fields"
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
                content: userContent
            }
        ]);

        return res.status(200).json({
            enhancedContent
        });

    } catch (error) {
        console.error("Professional Summary Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


// POST: /api/ai/enhance-job-desc
// Controller for enhancing job description
export const enhanceJobDescription = async (req, res) => {
    try {
        const { userContent } = req.body;

        if (!userContent || !userContent.trim()) {
            return res.status(400).json({
                message: "Missing required fields"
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
                content: userContent
            }
        ]);

        return res.status(200).json({
            enhancedContent
        });

    } catch (error) {
        console.error("Job Description Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};


// POST: /api/ai/upload-resume
// Controller for extracting resume information
export const uploadResume = async (req, res) => {
    try {
        const { resumeText, title } = req.body;
        const userId = req.userId;

        if (!resumeText || !resumeText.trim()) {
            return res.status(400).json({
                message: "Resume text is required"
            });
        }

        if (!userId) {
            return res.status(401).json({
                message: "User authentication required"
            });
        }

        const systemPrompt = `
            You are an expert resume data extraction assistant.
            Extract information accurately from the given resume.
            Do not invent missing information.
            Return only valid JSON.
        `;

        const userPrompt = `
            Extract the information from this resume:

            ${resumeText}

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

            If information is missing, use empty strings,
            empty arrays, or false as appropriate.
        `;

        const extractedData = await getAIResponse([
            {
                role: "system",
                content: systemPrompt
            },
            {
                role: "user",
                content: userPrompt
            }
        ], true);

        const parsedData = JSON.parse(extractedData);

        const newResume = await Resume.create({
            userId,
            title,
            ...parsedData
        });

        return res.status(201).json({
            resumeId: newResume._id
        });

    } catch (error) {
        console.error("Resume Upload Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};
