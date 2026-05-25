import os
import base64
import random
import json
import logging
from openai import OpenAI

logger = logging.getLogger(__name__)

MOCK_FOOD_ITEMS = [
    {"food_name": "香煎雞肉溫沙拉", "calories": 350.0, "protein": 28.0, "fat": 15.0, "carbs": 25.0},
    {"food_name": "炙烤鮭魚佐青花菜", "calories": 460.0, "protein": 34.0, "fat": 26.0, "carbs": 18.0},
    {"food_name": "健康燕麥堅果莓果碗", "calories": 280.0, "protein": 10.0, "fat": 8.0, "carbs": 42.0},
    {"food_name": "經典美式起司牛肉堡", "calories": 720.0, "protein": 32.0, "fat": 38.0, "carbs": 62.0},
    {"food_name": "日式豚骨拉麵", "calories": 680.0, "protein": 26.0, "fat": 24.0, "carbs": 85.0},
    {"food_name": "鮮味蝦仁炒飯", "calories": 550.0, "protein": 24.0, "fat": 16.0, "carbs": 75.0},
    {"food_name": "酪梨吐司配荷包蛋", "calories": 390.0, "protein": 15.0, "fat": 22.0, "carbs": 33.0}
]

class AIVisionService:
    @staticmethod
    def get_mock_result(filename: str = "") -> dict:
        """
        根據檔名關鍵字或隨機返回 Mock 飲食辨識結果
        """
        fn_lower = filename.lower()
        if "salad" in fn_lower or "沙拉" in fn_lower:
            return MOCK_FOOD_ITEMS[0].copy()
        elif "salmon" in fn_lower or "fish" in fn_lower or "鮭魚" in fn_lower or "魚" in fn_lower:
            return MOCK_FOOD_ITEMS[1].copy()
        elif "oat" in fn_lower or "yogurt" in fn_lower or "燕麥" in fn_lower or "優格" in fn_lower:
            return MOCK_FOOD_ITEMS[2].copy()
        elif "burger" in fn_lower or "hamburger" in fn_lower or "漢堡" in fn_lower:
            return MOCK_FOOD_ITEMS[3].copy()
        elif "noodle" in fn_lower or "ramen" in fn_lower or "拉麵" in fn_lower or "麵" in fn_lower:
            return MOCK_FOOD_ITEMS[4].copy()
        elif "rice" in fn_lower or "fried_rice" in fn_lower or "炒飯" in fn_lower or "飯" in fn_lower:
            return MOCK_FOOD_ITEMS[5].copy()
        elif "avocado" in fn_lower or "egg" in fn_lower or "酪梨" in fn_lower or "蛋" in fn_lower:
            return MOCK_FOOD_ITEMS[6].copy()
        
        # 隨機回傳
        return random.choice(MOCK_FOOD_ITEMS).copy()

    @staticmethod
    def recognize_food_image(file_path: str) -> dict:
        """
        辨識食物圖片。如果配置了 API Key 則呼叫 OpenAI GPT-4o Vision API，
        否則進入 Mock 模式。
        """
        api_key = os.getenv("OPENAI_API_KEY")
        filename = os.path.basename(file_path)

        if not api_key:
            logger.info("OPENAI_API_KEY 未設定，啟用 Mock 辨識模式")
            return AIVisionService.get_mock_result(filename)

        try:
            # 讀取圖片並進行 base64 編碼
            with open(file_path, "rb") as image_file:
                base64_image = base64.b64encode(image_file.read()).decode("utf-8")

            client = OpenAI(api_key=api_key)
            prompt = (
                "You are an expert nutritionist. Analyze this food image and estimate the meal name (in Traditional Chinese), "
                "total calories (kcal), protein (g), fat (g), and carbs (g). "
                "You MUST return ONLY a raw JSON object. Do NOT wrap it in ```json ... ``` blocks, markdown, or any explanation. "
                "The JSON schema must be strictly: "
                '{"food_name": "食物名稱", "calories": 123.4, "protein": 12.3, "fat": 5.6, "carbs": 34.5}'
            )

            response = client.chat.completions.create(
                model="gpt-4o",
                response_format={"type": "json_object"},
                messages=[
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": prompt},
                            {
                                "type": "image_url",
                                "image_url": {
                                    "url": f"data:image/jpeg;base64,{base64_image}"
                                }
                            }
                        ]
                    }
                ],
                max_tokens=300
            )

            result_text = response.choices[0].message.content.strip()
            data = json.loads(result_text)
            
            # 驗證必要欄位是否齊全，若是則回傳
            required_keys = ["food_name", "calories", "protein", "fat", "carbs"]
            if all(k in data for k in required_keys):
                return {
                    "food_name": str(data["food_name"]),
                    "calories": float(data["calories"]),
                    "protein": float(data["protein"]),
                    "fat": float(data["fat"]),
                    "carbs": float(data["carbs"]),
                    "confidence": "high"
                }
            else:
                raise ValueError("AI 回傳的 JSON 欄位不完整")

        except Exception as e:
            logger.error(f"AI 影像辨識出錯：{str(e)}。降級使用 Mock 辨識模式。")
            return AIVisionService.get_mock_result(filename)
