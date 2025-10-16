<template>
	<v-card :style="'height:100%'">
		<v-layout>
			<v-app-bar color="primary" density="compact">
				<template v-slot:prepend>
					<v-app-bar-nav-icon variant="text" @click.stop="drawer = !drawer"></v-app-bar-nav-icon>
				</template>

				<v-app-bar-title>Gemini Tool</v-app-bar-title>

				<template v-slot:append>
					<v-btn icon="mdi-dots-vertical"></v-btn>
				</template>
			</v-app-bar>
			<v-navigation-drawer v-model="drawer" :location="$vuetify.display.mobile ? 'bottom' : undefined" temporary>
				<v-list nav v-model="currentChat">
					<v-list-item @click="loadChat(item); currentChat = item; drawer = false" v-for="item in items" link
						:key="item">{{
							item
						}}</v-list-item>
					<v-list-item
						@click="currentChat = null; drawer = false; config = defaultConfig; this.newChatName = ''"><v-icon>mdi-plus</v-icon>Novo
						Chat</v-list-item>
				</v-list>
			</v-navigation-drawer>
			<v-main>
				<v-container fluid height="95vh">
					<v-row justify="center" dense>
						<v-col cols="10">
							<v-text-field v-if="!currentChat" v-model="newChatName" label="Nome do Chat"></v-text-field>
							<p class="text-warning pt-n4" v-if="items.includes(newChatName)">Já existe um chat com esse nome</p>
							<p class="blue">{{ currentChat }}</p>
							<v-textarea v-model="config.systemInstruction" label="System Instructions"></v-textarea>
							<v-card class="pb-5" id="card-messages" style="overflow: auto;" flat max-height="50vh">
								<v-row no-gutters dense v-for="item, idx in config.history" :key="'message' + idx">
									<p :id="'message-' + idx" style="word-break: break-all;" class="grey--text"><span
											class="primary--text font-weight-bold body-1">{{ item.role }}</span>:
										{{ item.parts[0].text }}</p>
								</v-row>
							</v-card>
						</v-col>
						<div style="position: fixed; width: 80%; bottom: 0%;">
							<v-textarea v-model="currentMessage"></v-textarea>
							<v-btn :disabled="(!currentChat && !newChatName) || items.includes(newChatName)" @click="saveChat()" color="blue"
								style="position: absolute; right: 1%; bottom: 40%;">Salvar</v-btn>
							<v-btn @click="useGemini(currentMessage)" color="primary"
								style="position: absolute; right: 1%; bottom: 18%;">Enviar</v-btn>
						</div>
					</v-row>

				</v-container>

			</v-main>
		</v-layout>
	</v-card>
</template>

<script>
import {
	HarmCategory,
	HarmBlockThreshold,
} from '@google/generative-ai'

const default_config = {
	history: [],
	model: "gemini-1.5-pro-exp-0827",
	systemInstruction: "",
	temperature: 1,
	top_p: 0.95,
	top_k: 64,
	max_output_tokens: 8147,
	response_mime_type: "text/plain",
};

export default {
	setup() {
		const { data: configData } = useFetch('/api/getConfig')
		return { configData }
	},
	data: () => ({
		drawer: false,
		group: null,
		systemInstructions: '',
		newChatName: '',
		currentChat: '',
		currentMessage: '',
		config: default_config,
		defaultConfig: default_config,
		items: []
	}),
	mounted() {
		this.items = this.configData
	},
	methods: {
		scrollToBottom() {
			this.$refs.bottomEl?.scrollIntoView({ behavior: 'smooth' });
		},
		async saveChat() {
			if (!this.currentChat) {
				this.currentChat = this.newChatName
				this.newChatName = ''
				this.items.push(this.currentChat)
				try {
					const response = await fetch('/api/saveChatList', {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json'
						},
						body: JSON.stringify({
							chatList : this.items
						})
					});

					if (response.ok) {
						const data = await response.json();
						console.log(data.message); // Log the success message
					} else {
						console.error('Error saving data:', response.status);
					}
				} catch (error) {
					console.error('Error saving data:', error);
				}
			}
			try {
				const response = await fetch('/api/saveData', {
					method: 'POST',
					headers: {
						'Content-Type': 'application/json'
					},
					body: JSON.stringify({
						data: this.config,
						filename: this.currentChat
					})
				});

				if (response.ok) {
					const data = await response.json();
					console.log(data.message); // Log the success message
				} else {
					console.error('Error saving data:', response.status);
				}
			} catch (error) {
				console.error('Error saving data:', error);
			}
		},
		async loadChat(item) {
			try {
				const response = await fetch(`/api/history/${item}`)
				if (!response.ok) {
					throw new Error(`HTTP error! status: ${response.status}`)
				}
				const data = await response.json()
				console.log(data)
				this.config = data

			} catch (err) {
				console.log(err)
			}
		},
		async useGemini(message = '') {
			try {
				const model = this.$gemini.getGenerativeModel({
					model: this.config.model,
					systemInstruction: this.config.systemInstruction,
				});
				const generationConfig = {
					"temperature": this.config.temperature,
					"top_p": this.config.top_p,
					"top_k": this.config.top_k,
					"max_output_tokens": this.config.max_output_tokens,
					"response_mime_type": this.config.response_mime_type
				}
				const chatSession = model.startChat({
					generationConfig,
					safety_settings: [
						{
							category: HarmCategory.HARM_CATEGORY_HARASSMENT,
							threshold: HarmBlockThreshold.BLOCK_NONE,
						},
						{
							category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
							threshold: HarmBlockThreshold.BLOCK_NONE,
						},
						{
							category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
							threshold: HarmBlockThreshold.BLOCK_NONE,
						},
						{
							category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
							threshold: HarmBlockThreshold.BLOCK_NONE,
						},
					],
					history: this.config.history
				});
				const result = await chatSession.sendMessage(message);
				console.log(result.response.text())
				//this.config.history.push({
				//	role: 'user',
				//	parts: [
				//		{ text: 'sdafsdfdsafdsa' }
				//	]
				//})
				this.$nextTick(function () {
					const element = document.getElementById('card-messages');
					element.scrollTop = element.scrollHeight;
				})
			} catch (error) {

			}

		}

	},
	watch: {
		group() {
			this.drawer = false;
		},
	},
};
</script>

<style></style>