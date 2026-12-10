import { ChatOpenAI } from "@langchain/openai";
import LangChainChatProvider, { ChatModelOptions } from "./LangChainChatProvider";

export interface OpenAiChatConfig {
    apiKey?: string;
    model: string;
    /** Any OpenAI-compatible server (LM Studio, vLLM, LocalAI...) */
    baseUrl?: string;
}

export default class OpenAiChatProvider extends LangChainChatProvider {
    constructor(private readonly config: OpenAiChatConfig) {
        super();
    }

    protected createModel({ temperature, maxTokens }: ChatModelOptions) {
        const reasoning = isReasoningModel(this.config.model);
        return new ChatOpenAI({
            model: this.config.model,
            apiKey: this.config.apiKey,
            configuration: this.config.baseUrl ? { baseURL: this.config.baseUrl } : undefined,
            // Reasoning models reject any temperature but the default; low effort keeps
            // latency and cost down while still planning document searches
            ...(reasoning ? { reasoning: { effort: "low" as const } } : { temperature }),
            maxTokens,
        });
    }
}

/** o-series and GPT-5+ (except the -chat aliases) are reasoning models. */
function isReasoningModel(model: string): boolean {
    return /^o\d/.test(model) || (/^gpt-([5-9]|\d{2})/.test(model) && !/^gpt-\d+(\.\d+)?-chat/.test(model));
}
