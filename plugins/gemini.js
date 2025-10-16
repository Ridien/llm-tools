import { GoogleGenerativeAI } from '@google/generative-ai'


export default defineNuxtPlugin((app) => {
	const genAI = new GoogleGenerativeAI(app.$config.public.GEMINI_API_KEY);
	return {
		provide: {
			gemini: genAI
		}
	}
})