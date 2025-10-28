import openai
from typing import Dict, Any
from app.config import settings

class LLMClient:
    """Base class for LLM clients"""
    
    async def generate(self, prompt: str) -> str:
        raise NotImplementedError

class VertexClient(LLMClient):
    def __init__(self, model: str, config: Dict[str, Any]):
        self.client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        self.model = model
        self.config = config
    
    async def generate(self, prompt: str) -> str:
        response = await self.client.chat.completions.create(
            model=self.model,
            messages=[{"role": "user", "content": prompt}],
            temperature=self.config.get("temperature", 0)
        )
        return response.choices[0].message.content

class StellarClient(LLMClient):
    def __init__(self, model: str, config: Dict[str, Any]):
        self.client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        self.model = model
        self.config = config
    
    async def generate(self, prompt: str) -> str:
        response = await self.client.messages.create(
            model=self.model,
            temperature=self.config.get("temperature", 0),
            messages=[{"role": "user", "content": prompt}]
        )
        return response.content[0].text

def get_llm_client(model_config: Dict[str, Any]) -> LLMClient:
    """Factory function to get appropriate LLM client"""
    provider = model_config["provider"]
    model = model_config["model_id"]
    config = model_config.get("config", {})
    
    if provider == "openai":
        return VertexClient(model, config)
    elif provider == "anthropic":
        return StellarClient(model, config)
    else:
        raise ValueError(f"Unsupported provider: {provider}")