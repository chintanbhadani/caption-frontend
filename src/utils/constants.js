export const MAX_FILE_SIZE = 5000000;

export const validImageTypes = ['image/png', 'image/jpeg', 'image/jpg'];

export const OPENROUTER_API_URL = "https://openrouter.ai/api/v1/chat/completions"

export const errMessageFormatter = (message) => message.replace(/"+/g, '');
