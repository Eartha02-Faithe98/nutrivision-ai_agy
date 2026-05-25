import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from app.database import init_db
from app.routers import user, meal, stats

app = FastAPI(
    title="NutriVision AI API",
    description="智慧個人健康管理系統的後端 API 服務",
    version="1.0.0"
)

# 配置 CORS，允許前端跨域存取
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 在開發環境允許所有來源，生產環境應限縮
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 確保 uploads/ 資料夾存在
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "uploads")
if not os.path.exists(UPLOAD_DIR):
    os.makedirs(UPLOAD_DIR)

# 掛載靜態檔案目錄，使上傳的圖片可被前端以 URL 直接存取
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")

# 在 App 啟動時初始化資料庫表
@app.on_event("startup")
def on_startup():
    init_db()

# 註冊 API 路由
app.include_router(user.router)
app.include_router(meal.router)
app.include_router(stats.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to NutriVision AI API. Use /docs for API documentation."}
