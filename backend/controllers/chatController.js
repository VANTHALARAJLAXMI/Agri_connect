const OPENAI_CHAT_URL = 'https://api.openai.com/v1/chat/completions';
const MAX_MESSAGE_LENGTH = 2000;
const MAX_HISTORY_ITEMS = 10;
const DEFAULT_IMAGE_PROMPT =
    'Please examine this leaf photo. Describe visible symptoms, possible causes, and safe next steps.';
const { loadAgriConnectContext } = require('../services/chatContextService');

const systemPrompt = [
    'You are AgriConnect, an agricultural information assistant for farmers.',
    'Answer factual questions only from the AgriConnect website data provided in this conversation and what is directly visible in a user-provided photo.',
    'Do not use outside knowledge or invent weather conditions, market prices, scheme details, crop guidance, or website functionality.',
    'If the website data does not contain the answer, clearly say that the information is not currently available on AgriConnect and point to the relevant in-site page when known.',
    'For market prices, state the crop, market, unit, and recorded date; do not describe an undated or old record as live.',
    'For schemes, use only the site records and do not infer eligibility or benefits that are not included.',
    'For weather, use only the supplied AgriConnect weather result; if it is unavailable, say so and suggest using the Weather page to choose a location.',
    'When a leaf image is attached, describe only visible symptoms; do not present a photo-based result as a definitive diagnosis.',
    'Give disease-specific recommendations only when supported by a published AgriConnect advisory; otherwise say the site has no confirmed recommendation and suggest contacting an agriculture officer.',
    'Do not replace local agricultural officers or laboratory testing.',
    'Respond naturally to greetings and answer in Telugu when the user writes in Telugu; otherwise reply in English.',
    'Clearly distinguish an AgriConnect record from live external information.'
].join(' ');

const safeDiagnosticField = (value) => {
    if (typeof value !== 'string') return undefined;
    const safeValue = value.replace(/[\r\n]/g, '').slice(0, 120);
    return safeValue || undefined;
};

const getRetryAfterSeconds = (response) => {
    const retryAfter = response.headers?.get?.('retry-after');
    if (typeof retryAfter !== 'string' || !retryAfter.trim()) return null;

    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) {
        return Math.max(1, Math.min(3600, Math.ceil(seconds)));
    }

    const retryDate = Date.parse(retryAfter);
    if (!Number.isFinite(retryDate)) return null;
    return Math.max(1, Math.min(3600, Math.ceil((retryDate - Date.now()) / 1000)));
};

const getProviderFailure = (response, providerError, hasImage = false) => {
    const code = safeDiagnosticField(providerError?.code);
    const type = safeDiagnosticField(providerError?.type);
    const requestId = safeDiagnosticField(
        response.headers?.get?.('x-request-id')
    );

    console.error('OpenAI chat request was rejected', {
        status: response.status,
        code,
        type,
        requestId
    });

    if (
        response.status === 401 ||
        response.status === 403 ||
        code === 'invalid_api_key'
    ) {
        return {
            status: 502,
            message: 'OpenAI rejected the credentials. Check OPENAI_API_KEY in backend/.env.'
        };
    }

    if (response.status === 429) {
        if (code === 'insufficient_quota') {
            return {
                status: 503,
                message: 'The OpenAI project has reached its quota. Check its billing and usage limits.'
            };
        }

        const retryAfterSeconds = getRetryAfterSeconds(response) || 60;
        return {
            status: 429,
            retryAfterSeconds,
            message: `The OpenAI rate limit was reached. Wait ${retryAfterSeconds} seconds before retrying; if it continues, check project rate limits and usage.`
        };
    }

    if (response.status === 404 || code === 'model_not_found') {
        return {
            status: 503,
            message: 'The configured OpenAI model is unavailable. Check OPENAI_MODEL in backend/.env.'
        };
    }

    if (response.status === 400 && hasImage) {
        return {
            status: 400,
            message: 'OpenAI rejected the leaf photo request. Check that OPENAI_MODEL supports image input and that the photo is a valid JPEG, PNG, or WebP.'
        };
    }

    if (response.status >= 500) {
        return {
            status: 502,
            message: `OpenAI is temporarily unavailable (provider status ${response.status}). Try again shortly.`
        };
    }

    return {
        status: 502,
        message: `OpenAI rejected the request (provider status ${response.status}). Check the backend log for its diagnostic code.`
    };
};

const normalizeHistory = (history) => {
    let items = history;
    if (items === undefined || items === null || items === '') return [];
    if (typeof items === 'string') {
        try {
            items = JSON.parse(items);
        } catch {
            return null;
        }
    }
    if (!Array.isArray(items)) return null;

    return items
        .slice(-MAX_HISTORY_ITEMS)
        .map((item) => {
            if (!item || typeof item.text !== 'string') return null;
            const role = item.role === 'model' ? 'assistant' : item.role;
            if (!['user', 'assistant'].includes(role)) return null;

            const content = item.text.trim().slice(0, MAX_MESSAGE_LENGTH);
            return content ? { role, content } : null;
        })
        .filter(Boolean);
};

const sendMessage = async (req, res) => {
    const body = req.body || {};
    const submittedMessage = typeof body.message === 'string' ? body.message.trim() : '';
    const image = req.file;
    const message = submittedMessage || (image ? DEFAULT_IMAGE_PROMPT : '');
    const userId = typeof body.userId === 'string' ? body.userId.trim() : '';

    if (!message) {
        return res.status(400).json({
            success: false,
            message: 'A message or leaf photo is required'
        });
    }
    if (message.length > MAX_MESSAGE_LENGTH) {
        return res.status(400).json({
            success: false,
            message: `Messages must be ${MAX_MESSAGE_LENGTH} characters or fewer`
        });
    }
    if (!userId) {
        return res.status(400).json({
            success: false,
            message: 'A userId is required'
        });
    }
    if (userId !== req.user.id) {
        return res.status(403).json({
            success: false,
            message: 'The supplied userId does not match the signed-in account'
        });
    }

    const history = normalizeHistory(body.history);
    if (!history) {
        return res.status(400).json({
            success: false,
            message: 'Conversation history must be a valid JSON array'
        });
    }

    const apiKey = process.env.OPENAI_API_KEY?.trim();
    if (!apiKey) {
        console.error('AI chat is not configured: OPENAI_API_KEY is empty');
        return res.status(503).json({
            success: false,
            message: 'AI chat is not configured. Set OPENAI_API_KEY in backend/.env.'
        });
    }

    let websiteContext;
    try {
        websiteContext = await loadAgriConnectContext(req.user);
    } catch (error) {
        console.error('AgriConnect chat context load failed', {
            name: safeDiagnosticField(error.name),
            code: safeDiagnosticField(error.code)
        });
        return res.status(500).json({
            success: false,
            message: 'Unable to load current AgriConnect website information.'
        });
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
        const response = await fetch(OPENAI_CHAT_URL, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    {
                        role: 'system',
                        content: `AgriConnect website data (the only factual source for site information): ${JSON.stringify(websiteContext)}`
                    },
                    ...history,
                    {
                        role: 'user',
                        content: image
                            ? [
                                { type: 'text', text: message },
                                {
                                    type: 'image_url',
                                    image_url: {
                                        url: `data:${image.mimetype};base64,${image.buffer.toString('base64')}`,
                                        detail: 'auto'
                                    }
                                }
                            ]
                            : message
                    }
                ],
                max_tokens: 500,
                temperature: 0.4
            }),
            signal: controller.signal
        });

        let data;
        try {
            data = await response.json();
        } catch {
            data = null;
        }

        if (!response.ok) {
            const failure = getProviderFailure(response, data?.error, Boolean(image));
            if (failure.retryAfterSeconds) {
                res.set('Retry-After', String(failure.retryAfterSeconds));
            }
            return res.status(failure.status).json({
                success: false,
                message: failure.message,
                ...(failure.retryAfterSeconds
                    ? { retryAfterSeconds: failure.retryAfterSeconds }
                    : {})
            });
        }

        const reply = data?.choices?.[0]?.message?.content;
        if (typeof reply !== 'string' || !reply.trim()) {
            console.error('OpenAI returned an empty or malformed chat response', {
                status: response.status
            });
            return res.status(502).json({
                success: false,
                message: 'OpenAI returned no usable reply. Please try again.'
            });
        }

        return res.json({
            success: true,
            reply: reply.trim()
        });
    } catch (error) {
        if (error.name === 'AbortError') {
            console.error('OpenAI chat request timed out after 20 seconds');
            return res.status(504).json({
                success: false,
                message: 'The OpenAI response timed out after 20 seconds. Please try again.'
            });
        }

        console.error('Could not connect to OpenAI for chat', {
            name: safeDiagnosticField(error.name),
            code: safeDiagnosticField(error.code || error.cause?.code)
        });
        return res.status(502).json({
            success: false,
            message: 'Could not connect to OpenAI. Check the backend network and try again.'
        });
    } finally {
        clearTimeout(timeout);
    }
};

module.exports = { sendMessage };
