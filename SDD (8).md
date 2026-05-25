# NutriVision AI 軟體設計文件 (SDD)

## 文件資訊
| 項目 | 內容 |
|------|------|
| 文件版本 | 1.0 |
| 建立日期 | 2026年5月17日 |
| 對應 PRD 版本 | 1.0 |
| 文件狀態 | 已核准 |
| 適用對象 | AI Coding Agent (Cursor, Claude Code, etc.) |

---

## 1. 簡介

### 1.1 文件目的
本文件旨在為 **NutriVision AI 智慧個人健康管理系統** 提供詳細的技術架構與實作規格。本文件專為 AI Coding Agent 優化，確保 AI 能理解系統邏輯、資料結構及開發順序，從而生成高品質、低錯誤率的程式碼。

### 1.2 專案概述
- **專案目標**：透過 AI 影像辨識技術簡化飲食記錄流程，結合精準的 TDEE 計算與體重追蹤，協助使用者達成減重目標。
- **核心功能摘要**：AI 拍照識食、三大營養素分析、智慧 TDEE 動態計算、體重趨勢圖表、每日熱量預算儀表板。
- **預期使用者**：追求健康生活、需控管飲食熱量與營養比例的個人使用者。

### 1.3 系統範圍
- **系統邊界定義**：本系統為本機運行的 Web 應用程式。
- **包含的功能**：使用者設定檔管理、AI 飲食辨識與修正、歷史紀錄查詢、數據統計分析。
- **不包含的功能**：社交功能（加好友）、多人連線、雲端同步（本機 SQLite 儲存）、複雜的支付系統。

### 1.4 術語與縮寫
| 術語 | 定義 |
|------|------|
| BMR | 基礎代謝率 (Basal Metabolic Rate) |
| TDEE | 每日總消耗熱量 (Total Daily Energy Expenditure) |
| Macros | 三大營養素：蛋白質、脂肪、碳水化合物 |
| GPT-4o | 本系統使用的 AI 影像辨識核心模型 |

---

## 2. 技術架構

### 2.1 技術選型總覽
| 層級 | 技術選擇 | 版本 | 選用理由 |
|------|----------|------|----------|
| 前端框架 | React (Vite) | 18+ | 啟動極快，生態系健全，AI 生成組件準確率高。 |
| 樣式/UI | Tailwind CSS + Shadcn UI | 最新 | 宣告式語法，便於 AI 快速建構美觀的儀表板。 |
| 後端框架 | Python FastAPI | 0.100+ | 高效能、自動生成 OpenAPI 文件，對 AI 處理非常友善。 |
| 資料庫 | SQLite | 3.x | 單檔案無需部署，適合本機開發與內部工具。 |
| ORM | SQLModel (SQLAlchemy) | 最新 | 結合 Pydantic 與 SQLAlchemy，類型安全且程式碼簡潔。 |
| AI 辨識 | OpenAI API (GPT-4o) | - | 業界最強影像辨識與營養估算能力。 |

### 2.2 系統架構圖
```
┌─────────────────────────────────────────────────────────────┐
│                        用戶端 (Browser)                       │
│           (React Vite + Tailwind + Shadcn UI)               │
└─────────────────────────────────────────────────────────────┘
                              │ HTTP / JSON
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      後端服務 (FastAPI)                       │
│  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐          │
│  │ AI Service  │  │ Health Math │  │ Data Sync   │          │
│  └─────────────┘  └─────────────┘  └─────────────┘          │
└─────────────────────────────────────────────────────────────┘
          │                   │                   │
          ▼                   ▼                   ▼
┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐
│ OpenAI Vision API│  │   SQLite DB      │  │ Local Filesystem │
│ (Food Recognition)│  │ (nutrivision.db) │  │ (Images Storage) │
└──────────────────┘  └──────────────────┘  └──────────────────┘
```

### 2.3 目錄結構
```
nutrivision_app/
├── backend/                # FastAPI 後端
│   ├── app/
│   │   ├── main.py         # 程式入口
│   │   ├── models.py       # SQLModel 資料模型
│   │   ├── database.py     # DB 連線配置
│   │   ├── schemas.py      # Pydantic 驗證模型
│   │   ├── services/       # 業務邏輯 (AI, Math)
│   │   └── routers/        # API 路由
│   ├── uploads/            # 飲食圖片儲存
│   ├── .env                # 環境變數 (API Key)
│   └── requirements.txt
├── frontend/               # React 前端
│   ├── src/
│   │   ├── components/     # UI 組件 (Shadcn)
│   │   ├── hooks/          # 自定義 Hook (Zustand)
│   │   ├── pages/          # 頁面 (Dashboard, Log)
│   │   ├── services/       # API 請求處理 (Axios)
│   │   └── lib/            # 工具函式
│   ├── tailwind.config.js
│   └── package.json
└── README.md
```

---

## 3. 資料設計

### 3.1 資料庫選型
- **選用資料庫**：SQLite
- **選用理由**：零配置、輕量、適合個人工具開發。資料儲存於單一檔案中，方便使用者備份。
- **連線方式**：使用 Python 的 `SQLModel` 異步連線。

### 3.2 實體關係圖 (ER Diagram)
```
[Users] 1 ──── * [MealLogs]
    │
    └── 1 ──── * [WeightHistory]
    │
    └── 1 ──── * [ActivityLogs]
```

### 3.3 資料表設計

**Table: users** (用戶設定)
| 欄位名稱 | 資料型態 | 允許 NULL | 預設值 | 說明 | 約束 |
|----------|----------|-----------|--------|------|------|
| id | INTEGER | NO | AUTO | 主鍵 | PRIMARY KEY |
| gender | TEXT | NO | - | male / female | - |
| age | INTEGER | NO | - | 年齡 | - |
| height | FLOAT | NO | - | 身高 (cm) | - |
| weight | FLOAT | NO | - | 目前體重 (kg) | - |
| activity_level | FLOAT | NO | 1.2 | 活動係數 (1.2-1.9) | - |
| target_weekly_loss| FLOAT | NO | 0.5 | 每週減重目標 | - |
| daily_calorie_goal| INTEGER | NO | - | 計算出的目標熱量 | - |

**Table: meal_logs** (飲食紀錄)
| 欄位名稱 | 資料型態 | 允許 NULL | 預設值 | 說明 | 約束 |
|----------|----------|-----------|--------|------|------|
| id | INTEGER | NO | AUTO | 主鍵 | PRIMARY KEY |
| user_id | INTEGER | NO | - | 關聯用戶 | FOREIGN KEY |
| food_name | TEXT | NO | - | 食物名稱 | - |
| calories | FLOAT | NO | 0 | 熱量 (kcal) | - |
| protein | FLOAT | NO | 0 | 蛋白質 (g) | - |
| fat | FLOAT | NO | 0 | 脂肪 (g) | - |
| carbs | FLOAT | NO | 0 | 碳水化合物 (g) | - |
| image_url | TEXT | YES | NULL | 本機圖片路徑 | - |
| created_at | DATETIME | NO | NOW | 紀錄時間 | - |

**Table: weight_history** (體重歷史)
| 欄位名稱 | 資料型態 | 允許 NULL | 預設值 | 說明 | 約束 |
|----------|----------|-----------|--------|------|------|
| id | INTEGER | NO | AUTO | 主鍵 | PRIMARY KEY |
| user_id | INTEGER | NO | - | 關聯用戶 | FOREIGN KEY |
| weight | FLOAT | NO | - | 紀錄體重 (kg) | - |
| recorded_at| DATE | NO | TODAY | 紀錄日期 | UNIQUE |

---

## 4. 模組設計

### 4.1 模組總覽
| 模組名稱 | 檔案路徑 | 職責 | 依賴模組 |
|----------|----------|------|----------|
| User Module | `routers/user.py` | 處理用戶 Profile 與 TDEE 計算 | `services/health_math.py` |
| AI Vision | `services/ai_vision.py`| 呼叫 OpenAI 進行食物辨識 | OpenAI SDK |
| Meal Module | `routers/meal.py` | 飲食紀錄的 CRUD | `services/ai_vision.py` |
| Stats Module| `routers/stats.py` | 彙整報表與趨勢數據 | `models.py` |

### 4.2 核心計算模組 (`services/health_math.py`)

**職責：** 負責所有健康相關的數學公式計算，確保數值精準。

```python
class HealthCalculator:
    """健康數據計算類別"""

    @staticmethod
    def calculate_tdee(gender: str, weight: float, height: float, age: int, activity_level: float) -> int:
        """
        使用 Mifflin-St Jeor 公式計算 TDEE
        """
        if gender == "male":
            bmr = 10 * weight + 6.25 * height - 5 * age + 5
        else:
            bmr = 10 * weight + 6.25 * height - 5 * age - 161
        return int(bmr * activity_level)

    @staticmethod
    def calculate_daily_goal(tdee: int, weekly_loss_goal: float) -> int:
        """
        根據減重目標計算每日建議攝取熱量 (1kg 脂肪 = 7700 kcal)
        """
        deficit = (weekly_loss_goal * 7700) / 7
        return int(tdee - deficit)
```

### 4.3 AI 辨識模組 (`services/ai_vision.py`)

**職責：** 將圖片發送至 GPT-4o 並解析為結構化 JSON。

**核心流程：**
1. 接收圖片 Base64 或檔案路徑。
2. 使用 Prompt 指引 AI 識別食物及其重量估算。
3. 強制要求 AI 回傳 JSON 格式 (food_name, calories, protein, fat, carbs)。
4. 若辨識失敗，回傳標準錯誤格式以便前端處理。

---

## 5. 介面設計

### 5.1 使用者介面 (UI) 設計

**頁面清單：**
| 頁面名稱 | 路徑 | 功能說明 | 主要元件 |
|----------|------|----------|----------|
| 儀表板 | `/` | 今日熱量與營養素進度 | Circular Progress, Quick Log |
| 飲食日誌 | `/logs` | 歷史紀錄清單與編輯 | Data Table, Image Preview |
| 體重追蹤 | `/weight` | 體重變化趨勢圖 | Recharts LineChart |
| 個人設定 | `/profile` | 設定身高體重與目標 | Shadcn Form |

### 5.2 API 設計

**`POST /api/meals/recognize`**
- **功能**: 上傳圖片並獲取 AI 辨識結果。
- **請求格式**: `multipart/form-data` (file)
- **回應範例**:
  ```json
  {
    "food_name": "煎鮭魚佐青花菜",
    "calories": 450,
    "protein": 35.0,
    "fat": 28.0,
    "carbs": 12.0,
    "confidence": "high"
  }
  ```

---

## 6. 安全設計

### 6.1 認證機制
- **認證方式**: 本機應用預設為單用戶模式。若需擴充，採用 **JWT (JSON Web Token)**。
- **實作說明**: API Key (OpenAI) 存儲於 `.env` 檔案中，嚴禁上傳至版本控制系統。

### 6.2 資料安全
- **敏感資料處理**: 用戶的身高體重存儲於本地 SQLite，不進行加密但限制僅本機存取。
- **SQL 注入防護**: 使用 SQLModel/SQLAlchemy 的參數化查詢。
- **影像存儲**: 圖片存儲於本機 `uploads/` 資料夾，資料庫僅記錄相對路徑。

---

## 7. 測試策略

### 7.1 測試案例概要
| 測試案例 ID | 測試項目 | 預期結果 | 優先級 |
|-------------|----------|----------|--------|
| TC-001 | TDEE 計算公式測試 | 男/女 不同參數下數值正確 | 高 |
| TC-002 | AI 辨識 API 呼叫 | 正確解析 JSON 並處理逾時異常 | 高 |
| TC-003 | 體重更新邏輯 | 同一天更新體重應為覆蓋而非新增 | 中 |

---

## 8. 部署與運維

### 8.1 環境需求
- **作業系統**: Windows 10+, macOS, or Linux
- **Python 版本**: 3.10+
- **Node.js 版本**: 18+ (Vite)
- **環境變數**:
  - `OPENAI_API_KEY`: 必填，用於影像辨識。
  - `DATABASE_URL`: 預設 `sqlite:///./nutrivision.db`

---

## 9. 實作路徑 (Implementation Roadmap)

### 階段 1: 後端基礎架構 (Backend Setup)
1. **初始化**: 建立 FastAPI 專案，配置 `requirements.txt`。
2. **資料庫**: 實作 `database.py` 與 `models.py`。
3. **數學邏輯**: 完成 `health_math.py` 並通過單元測試。

### 階段 2: AI 整合模組 (AI & Meal Logging)
1. **OpenAI Service**: 實作 `ai_vision.py`。
2. **路由開發**: 建立 `/api/meals/recognize` 與 `/api/meals/log`。
3. **檔案管理**: 處理圖片上傳與儲存邏輯。

### 階段 3: 前端核心 UI (Frontend Foundation)
1. **專案啟動**: Vite + Tailwind + Shadcn 初始化。
2. **狀態管理**: 建立 Zustand Store 儲存 User Profile 與今日攝取進度。
3. **主要頁面**: 完成 Profile 設定頁面與儀表板基本配置。

### 階段 4: 功能整合 (Integration)
1. **連動**: 實作前端上傳圖片後，跳出「AI 辨識結果確認視窗」。
2. **圖表**: 使用 Recharts 繪製體重與營養趨勢。
3. **優化**: 加入 Loading 骨架屏與 AI 辨識時的進度提示。

---

**技術顧問提示**: 
在實作 `services/ai_vision.py` 時，請確保 Prompt 包含 "Only return JSON" 關鍵字，以避免 GPT 回傳多餘的文字說明導致 JSON 解析失敗。