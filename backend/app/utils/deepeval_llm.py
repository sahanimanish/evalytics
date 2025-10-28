from langchain_google_vertexai import (
    ChatVertexAI,
    HarmBlockThreshold,
    HarmCategory
)

from langchain_openai import AzureChatOpenAI
from deepeval.models.base_model import DeepEvalBaseLLM

class GoogleVertexAI(DeepEvalBaseLLM):
    """Class to implement Vertex AI for DeepEval"""
    def __init__(self, model):
        self.model = model

    def load_model(self):
        return self.model

    def generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        return chat_model.invoke(prompt).content

    async def a_generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        res = await chat_model.ainvoke(prompt)
        return res.content

    def get_model_name(self):
        return "Vertex AI Model"

# Initialize safety filters for vertex model
# This is important to ensure no evaluation responses are blocked
# safety_settings = {
#     HarmCategory.HARM_CATEGORY_UNSPECIFIED: HarmBlockThreshold.BLOCK_NONE,
#     HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT: HarmBlockThreshold.BLOCK_NONE,
#     HarmCategory.HARM_CATEGORY_HATE_SPEECH: HarmBlockThreshold.BLOCK_NONE,
#     HarmCategory.HARM_CATEGORY_HARASSMENT: HarmBlockThreshold.BLOCK_NONE,
#     HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT: HarmBlockThreshold.BLOCK_NONE,
# }

# #TODO : Add values for project and location below
# custom_model_gemini = ChatVertexAI(
#     model_name="gemini-1.0-pro-002"
#     , safety_settings=safety_settings
#     , project= "<project-id>"
#     , location= "<region>" #example : us-central1
# )

# # initialize the  wrapper class
# vertexai_gemini = GoogleVertexAI(model=custom_model_gemini)
#print(vertexai_gemini.generate("Write me a joke"))


class AzureOpenAI(DeepEvalBaseLLM):
    def __init__(
        self,
        model
    ):
        self.model = model

    def load_model(self):
        return self.model

    def generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        return chat_model.invoke(prompt).content

    async def a_generate(self, prompt: str) -> str:
        chat_model = self.load_model()
        res = await chat_model.ainvoke(prompt)
        return res.content

    def get_model_name(self):
        return "Custom Azure OpenAI Model"

# Replace these with real values
# custom_model = AzureChatOpenAI(
#     openai_api_version=openai_api_version,
#     azure_deployment=azure_deployment,
#     azure_endpoint=azure_endpoint,
#     openai_api_key=openai_api_key,
# )
# azure_openai = AzureOpenAI(model=custom_model)
# print(azure_openai.generate("Write me a joke"))