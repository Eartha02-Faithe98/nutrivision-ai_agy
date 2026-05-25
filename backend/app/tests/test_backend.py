import unittest
from app.services.health_math import HealthCalculator
from app.services.ai_vision import AIVisionService

class TestHealthCalculator(unittest.TestCase):
    def test_male_tdee_calculation(self):
        # 參數：男、80kg、175cm、30歲、活動量 1.2
        # BMR = 10 * 80 + 6.25 * 175 - 5 * 30 + 5 = 800 + 1093.75 - 150 + 5 = 1748.75
        # TDEE = 1748.75 * 1.2 = 2098.5 -> 轉 int 為 2098
        tdee = HealthCalculator.calculate_tdee("male", 80, 175, 30, 1.2)
        self.assertEqual(tdee, 2098)

    def test_female_tdee_calculation(self):
        # 參數：女、60kg、160cm、25歲、活動量 1.375
        # BMR = 10 * 60 + 6.25 * 160 - 5 * 25 - 161 = 600 + 1000 - 125 - 161 = 1314
        # TDEE = 1314 * 1.375 = 1806.75 -> 轉 int 為 1806
        tdee = HealthCalculator.calculate_tdee("female", 60, 160, 25, 1.375)
        self.assertEqual(tdee, 1806)

    def test_daily_goal_calculation(self):
        # TDEE 2000, 減重 0.5kg 每週 (赤字 = 0.5 * 7700 / 7 = 550)
        # Goal = 2000 - 550 = 1450
        goal = HealthCalculator.calculate_daily_goal(2000, 0.5)
        self.assertEqual(goal, 1450)

    def test_daily_goal_safety_limit(self):
        # 確保每日熱量預算不會低於 1200 kcal 的安全限制
        goal = HealthCalculator.calculate_daily_goal(1400, 0.5)  # 1400 - 550 = 850
        self.assertEqual(goal, 1200)

class TestAIVisionService(unittest.TestCase):
    def test_mock_fallback_by_filename(self):
        # 測試檔名包含 salad 應返回香煎雞肉溫沙拉
        result = AIVisionService.get_mock_result("lunch_salad.jpg")
        self.assertEqual(result["food_name"], "香煎雞肉溫沙拉")
        self.assertEqual(result["calories"], 350.0)

        # 測試檔名不包含任何關鍵字應返回隨機一項（結構正確）
        result_random = AIVisionService.get_mock_result("my_meal.png")
        self.assertIn("food_name", result_random)
        self.assertGreater(result_random["calories"], 0)

if __name__ == "__main__":
    unittest.main()
