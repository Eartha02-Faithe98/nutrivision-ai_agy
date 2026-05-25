import React, { useState } from 'react';
import { Upload, Smartphone, Check, HelpCircle, Flame, ArrowUpRight, Award } from 'lucide-react';
import { api } from '../services/api';

export default function Dashboard({ budget, onFileSelected, onSyncActivity, isSyncing }) {
  const [dragActive, setDragActive] = useState(false);
  const [syncSuccess, setSyncSuccess] = useState(false);
  const [syncedData, setSyncedData] = useState(null);

  // 處理檔案上傳
  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      onFileSelected(e.target.files[0]);
    }
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onFileSelected(e.dataTransfer.files[0]);
    }
  };

  // 模擬第三方 Health 數據同步
  const handleSyncClick = () => {
    if (isSyncing) return;
    
    // 觸發同步動畫
    onSyncActivity(true);
    setSyncSuccess(false);

    setTimeout(() => {
      // 隨機生成步數與消耗卡路里
      const steps = Math.floor(Math.random() * 5000) + 5000; // 5000 - 10000 步
      const caloriesBurned = Math.round((steps * 0.04) * 10) / 10; // 每步約 0.04 kcal
      
      setSyncedData({ steps, caloriesBurned });
      onSyncActivity(false, caloriesBurned); // 通知 App.jsx 更新 caloriesBurned 並重新獲取預算
      setSyncSuccess(true);
      
      // 5 秒後關閉成功徽章
      setTimeout(() => setSyncSuccess(false), 5000);
    }, 2000);
  };

  // 計算卡路里進度百分比 (用於 SVG 環狀)
  const goal = budget.daily_calorie_goal || 2000;
  const consumed = budget.calories_consumed || 0;
  const burned = budget.calories_burned || 0;
  const remaining = budget.calories_remaining || goal;
  
  // 圓環參數
  const radius = 80;
  const circumference = 2 * Math.PI * radius;
  // 已攝取佔目標比例 (最多 100%)
  const consumedPercentage = Math.min(consumed / (goal + burned || 1), 1);
  const strokeDashoffset = circumference - (consumedPercentage * circumference);

  // 營養素比例計算
  const getMacroPercent = (consumedVal, goalVal) => {
    if (!goalVal) return 0;
    return Math.min(Math.round((consumedVal / goalVal) * 100), 100);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 歡迎橫幅 */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold text-white tracking-tight">今日健康儀表板</h2>
          <p className="text-slate-400 text-sm mt-1">
            {budget.daily_calorie_goal ? '讓我們一步步達成今日的赤字目標，邁向更輕盈的自己！' : '請先在個人設定頁面建立您的健康檔案。'}
          </p>
        </div>

        {/* Health App Sync Widget */}
        <div className="relative">
          <button
            onClick={handleSyncClick}
            disabled={isSyncing || !budget.daily_calorie_goal}
            className={`py-3 px-5 rounded-2xl border font-bold flex items-center gap-2.5 transition-all shadow-md active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ${
              isSyncing 
                ? 'border-brand-green/30 bg-brand-green/5 text-brand-green'
                : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-700 hover:text-white'
            }`}
          >
            <Smartphone className={`w-5 h-5 text-brand-green ${isSyncing ? 'animate-bounce' : ''}`} />
            {isSyncing ? '正在自 Health App 同步...' : '同步 Apple Health / Google Fit'}
          </button>

          {/* Sync Success Balloon */}
          {syncSuccess && syncedData && (
            <div className="absolute right-0 top-14 z-20 w-72 glass-card border-brand-green/30 rounded-2xl p-4 shadow-2xl animate-fade-in flex gap-3">
              <div className="p-2 bg-brand-green/10 rounded-xl self-start">
                <Check className="w-5 h-5 text-brand-green" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-white text-sm">外部數據同步成功</h4>
                <p className="text-xs text-slate-400">已成功抓取您的步數與卡路里消耗：</p>
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-xs font-bold text-slate-200">🚶 {syncedData.steps.toLocaleString()} 步</span>
                  <span className="text-xs font-bold text-brand-orange">🔥 +{syncedData.caloriesBurned} kcal</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 核心卡路里環與 Macros */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 卡路里環 */}
        <div className="glass-card rounded-3xl p-6 shadow-xl flex flex-col items-center justify-center text-center relative overflow-hidden">
          <div className="absolute top-4 left-4 text-xs font-bold text-slate-400 tracking-wider uppercase">剩餘熱量預算</div>
          
          <div className="relative w-48 h-48 flex items-center justify-center mt-4">
            {/* SVG Ring Progress */}
            <svg className="w-full h-full transform -rotate-90">
              {/* Background Ring */}
              <circle
                cx="96"
                cy="96"
                r={radius}
                stroke="rgba(255, 255, 255, 0.05)"
                strokeWidth="12"
                fill="transparent"
              />
              {/* Active Progress Ring */}
              <circle
                cx="96"
                cy="96"
                r={radius}
                stroke={remaining >= 0 ? '#4CAF50' : '#ef4444'}
                strokeWidth="12"
                fill="transparent"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                className="transition-all duration-700 ease-out"
              />
            </svg>

            {/* Inner Content */}
            <div className="absolute flex flex-col items-center">
              <span className={`text-3xl font-black ${remaining >= 0 ? 'text-white' : 'text-red-400'}`}>
                {Math.round(remaining)}
              </span>
              <span className="text-slate-400 text-xs font-semibold mt-1">kcal 剩餘</span>
            </div>
          </div>

          {/* Calorie Formula Info */}
          <div className="grid grid-cols-3 gap-2 w-full mt-6 pt-4 border-t border-slate-800/80 text-xs font-medium">
            <div>
              <span className="text-slate-500 block">每日目標</span>
              <span className="text-slate-200 font-bold">{goal}</span>
            </div>
            <div className="border-x border-slate-800">
              <span className="text-slate-500 block">已攝取</span>
              <span className="text-brand-orange font-bold">{consumed}</span>
            </div>
            <div>
              <span className="text-slate-500 block">運動消耗</span>
              <span className="text-brand-green font-bold">+{burned}</span>
            </div>
          </div>
        </div>

        {/* 三大營養素進度條 */}
        <div className="glass-card rounded-3xl p-6 shadow-xl md:col-span-2 flex flex-col justify-between">
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-slate-400 tracking-wider uppercase">三大營養素攝取狀況</span>
            <span className="text-slate-400 text-xs flex items-center gap-1">建議比例: 25% 蛋 / 25% 脂 / 50% 碳</span>
          </div>

          <div className="space-y-5 my-6">
            {/* Protein */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-300 font-semibold flex items-center gap-1">🍗 蛋白質</span>
                <span className="text-slate-400 text-xs">
                  <strong className="text-white font-bold">{budget.protein_consumed}</strong> / {budget.protein_goal} g
                </span>
              </div>
              <div className="relative w-full h-3 bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-500 rounded-full transition-all duration-500" 
                  style={{ width: `${getMacroPercent(budget.protein_consumed, budget.protein_goal)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>進行度: {getMacroPercent(budget.protein_consumed, budget.protein_goal)}%</span>
                <span>熱量佔比: {budget.protein_consumed ? Math.round((budget.protein_consumed * 4 / (consumed || 1)) * 100) : 0}%</span>
              </div>
            </div>

            {/* Fat */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-300 font-semibold flex items-center gap-1">🥑 脂肪</span>
                <span className="text-slate-400 text-xs">
                  <strong className="text-white font-bold">{budget.fat_consumed}</strong> / {budget.fat_goal} g
                </span>
              </div>
              <div className="relative w-full h-3 bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-orange rounded-full transition-all duration-500" 
                  style={{ width: `${getMacroPercent(budget.fat_consumed, budget.fat_goal)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>進行度: {getMacroPercent(budget.fat_consumed, budget.fat_goal)}%</span>
                <span>熱量佔比: {budget.fat_consumed ? Math.round((budget.fat_consumed * 9 / (consumed || 1)) * 100) : 0}%</span>
              </div>
            </div>

            {/* Carbs */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-slate-300 font-semibold flex items-center gap-1">🍞 碳水化合物</span>
                <span className="text-slate-400 text-xs">
                  <strong className="text-white font-bold">{budget.carbs_consumed}</strong> / {budget.carbs_goal} g
                </span>
              </div>
              <div className="relative w-full h-3 bg-slate-950 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-brand-green rounded-full transition-all duration-500" 
                  style={{ width: `${getMacroPercent(budget.carbs_consumed, budget.carbs_goal)}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-[11px] text-slate-500">
                <span>進行度: {getMacroPercent(budget.carbs_consumed, budget.carbs_goal)}%</span>
                <span>熱量佔比: {budget.carbs_consumed ? Math.round((budget.carbs_consumed * 4 / (consumed || 1)) * 100) : 0}%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 拍照自動辨識區與說明 */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* 飲食拍照上傳區 */}
        <div className="glass-card rounded-3xl p-6 shadow-xl md:col-span-2 flex flex-col justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white flex items-center gap-1.5">
              🥗 AI 影像拍照記錄飲食
            </h3>
            <p className="text-xs text-slate-400">
              只需上傳您的食物照片，AI 將自動識別食物種類、重量，並估算熱量與三大營養素。
            </p>
          </div>

          {/* Drag & Drop Zone */}
          <div
            onDragEnter={handleDrag}
            onDragOver={handleDrag}
            onDragLeave={handleDrag}
            onDrop={handleDrop}
            className={`mt-6 border-2 border-dashed rounded-2xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
              dragActive 
                ? 'border-brand-green bg-brand-green/5' 
                : 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
            }`}
          >
            <input
              type="file"
              id="food-upload"
              accept="image/*"
              className="hidden"
              onChange={handleFileChange}
              disabled={!budget.daily_calorie_goal}
            />
            <label 
              htmlFor="food-upload" 
              className={`flex flex-col items-center cursor-pointer w-full h-full ${!budget.daily_calorie_goal ? 'pointer-events-none opacity-40' : ''}`}
            >
              <div className="p-4 bg-brand-green/10 rounded-2xl mb-4 text-brand-green transition-transform hover:scale-105">
                <Upload className="w-8 h-8" />
              </div>
              <span className="text-slate-200 font-bold text-sm">點擊上傳 或 拖曳食物照片至此</span>
              <span className="text-slate-500 text-xs mt-1.5">支援 JPG, PNG 格式</span>
            </label>
          </div>
        </div>

        {/* 減重科學知識庫 (補足 premium 感) */}
        <div className="glass-card rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
              <Award className="w-4 h-4 text-brand-orange" />
              科學減重指引
            </h3>
            <div className="space-y-3 pt-2 text-xs text-slate-400">
              <div className="flex gap-2">
                <span className="text-brand-green font-bold">1.</span>
                <p><strong>熱量赤字 (Calorie Deficit)</strong> 是科學減重的唯一準則。每日維持 500 kcal 赤字，即可達到每週減重約 0.5kg。</p>
              </div>
              <div className="flex gap-2">
                <span className="text-blue-400 font-bold">2.</span>
                <p>蛋白質具備高<strong>食物熱效應 (TEF)</strong>，能提升飽足感，在減脂期間保護肌肉不流失。</p>
              </div>
              <div className="flex gap-2">
                <span className="text-brand-orange font-bold">3.</span>
                <p>每日補充足夠水分 (體重 x 35 ml) 與 7,000 步以上的動態消耗，能使新陳代謝更旺盛。</p>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 text-xs text-brand-orange font-bold mt-4">
            <Flame className="w-4 h-4 animate-bounce" />
            科學飲食，智慧追蹤
          </div>
        </div>
      </div>
    </div>
  );
}
