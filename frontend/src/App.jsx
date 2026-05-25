import React, { useState, useEffect } from 'react';
import { LayoutDashboard, Calendar, Scale, Settings, Sparkles, AlertCircle } from 'lucide-react';
import { api } from './services/api';
import Dashboard from './pages/Dashboard';
import MealLogs from './pages/MealLogs';
import WeightTracker from './pages/WeightTracker';
import ProfileSettings from './pages/ProfileSettings';
import MealDialog from './pages/MealDialog';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [user, setUser] = useState(null);
  const [budget, setBudget] = useState({
    daily_calorie_goal: 0,
    calories_consumed: 0,
    calories_burned: 0,
    calories_remaining: 0,
    protein_goal: 0,
    protein_consumed: 0,
    fat_goal: 0,
    fat_consumed: 0,
    carbs_goal: 0,
    carbs_consumed: 0
  });
  const [meals, setMeals] = useState([]);
  const [weightHistory, setWeightHistory] = useState([]);
  
  // 模擬第三方運動同步的卡路里
  const [activityBurned, setActivityBurned] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);

  // 待 AI 辨識的圖片檔案
  const [uploadFile, setUploadFile] = useState(null);
  const [isMealDialogOpen, setIsMealDialogOpen] = useState(false);

  const [loading, setLoading] = useState(true);
  const [hasProfile, setHasProfile] = useState(false);

  // 初始化拉取使用者資料
  const fetchUserData = async () => {
    try {
      setLoading(true);
      const userData = await api.getUser();
      setUser(userData);
      setHasProfile(true);
      
      // 拉取其他關聯數據
      await refreshAllData(userData);
    } catch (err) {
      console.warn("未建立個人設定檔:", err.message);
      setHasProfile(false);
      // 導向設定檔頁面以引導使用者
      setActiveTab('profile');
    } finally {
      setLoading(false);
    }
  };

  const refreshAllData = async (currentUser = user) => {
    if (!currentUser) return;
    try {
      // 1. 飲食紀錄
      const mealsData = await api.getMeals();
      setMeals(mealsData);
      
      // 2. 體重歷史
      const weightsData = await api.getWeightHistory();
      setWeightHistory(weightsData);
      
      // 3. 今日預算數據 (傳入目前模擬同步的運動消耗)
      const budgetData = await api.getDailyBudget(activityBurned);
      setBudget(budgetData);
    } catch (err) {
      console.error("同步健康數據失敗:", err);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  // 監聽 activityBurned 變更時，重新更新今日熱量預算
  useEffect(() => {
    if (hasProfile) {
      api.getDailyBudget(activityBurned)
        .then(setBudget)
        .catch(console.error);
    }
  }, [activityBurned, hasProfile]);

  const handleProfileUpdated = (updatedUser) => {
    setUser(updatedUser);
    setHasProfile(true);
    refreshAllData(updatedUser);
    setActiveTab('dashboard'); // 自動跳轉回儀表板
  };

  const handleMealLogged = () => {
    refreshAllData();
  };

  const handleMealDeleted = () => {
    refreshAllData();
  };

  const handleWeightUpdated = async () => {
    // 重新撈取使用者（因最新體重會寫回 User 表）與歷史紀錄
    try {
      const userData = await api.getUser();
      setUser(userData);
      refreshAllData(userData);
    } catch (err) {
      console.error(err);
    }
  };

  // 處理檔案選擇
  const handleFileSelected = (file) => {
    setUploadFile(file);
    setIsMealDialogOpen(true);
  };

  // 處理第三方健康同步
  const handleSyncActivity = (syncing, burnedKcal = 0) => {
    setIsSyncing(syncing);
    if (!syncing && burnedKcal > 0) {
      // 累加步數消耗卡路里
      setActivityBurned(prev => prev + burnedKcal);
    }
  };

  // 渲染當前 Tab 頁面
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            budget={budget} 
            onFileSelected={handleFileSelected} 
            onSyncActivity={handleSyncActivity}
            isSyncing={isSyncing}
          />
        );
      case 'meals':
        return (
          <MealLogs 
            meals={meals} 
            onMealDeleted={handleMealDeleted} 
            onMealLogged={handleMealLogged}
          />
        );
      case 'weight':
        return (
          <WeightTracker 
            user={user} 
            weightHistory={weightHistory} 
            onWeightUpdated={handleWeightUpdated}
          />
        );
      case 'profile':
        return (
          <ProfileSettings 
            user={user} 
            onProfileUpdated={handleProfileUpdated} 
          />
        );
      default:
        return <Dashboard budget={budget} onFileSelected={handleFileSelected} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col">
      {/* 磨砂玻璃頂部導航欄 */}
      <header className="sticky top-0 z-40 bg-slate-900/60 backdrop-blur-md border-b border-slate-800/80 px-4 md:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-gradient-to-tr from-brand-green to-brand-green-dark text-white rounded-xl shadow-lg shadow-brand-green/20">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white">NutriVision <span className="text-brand-green">AI</span></h1>
              <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">智慧個人健康管理</span>
            </div>
          </div>

          {/* User Status Bar */}
          {hasProfile && user && (
            <div className="hidden sm:flex items-center gap-4 text-xs font-semibold bg-slate-950 border border-slate-800/60 px-3 py-1.5 rounded-full">
              <span className="text-slate-400">⚡ 當前目標: <strong className="text-brand-orange">{user.daily_calorie_goal} kcal</strong></span>
              <span className="text-slate-600">|</span>
              <span className="text-slate-400">⚖️ 體重: <strong className="text-white">{user.weight} kg</strong></span>
            </div>
          )}
        </div>
      </header>

      {/* 主內容區 */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 md:px-8 py-8 pb-24">
        {loading ? (
          <div className="h-96 flex flex-col items-center justify-center gap-3">
            <span className="w-10 h-10 border-4 border-brand-green border-t-transparent rounded-full animate-spin"></span>
            <span className="text-slate-400 text-sm font-semibold">載入健康管理系統中...</span>
          </div>
        ) : (
          <>
            {/* 未設定個人設定檔提示 */}
            {!hasProfile && (
              <div className="bg-brand-orange/10 border border-brand-orange/20 text-brand-orange p-4 rounded-2xl flex items-center gap-3 mb-6 max-w-2xl mx-auto">
                <AlertCircle className="w-5 h-5 flex-shrink-0" />
                <div className="text-xs sm:text-sm">
                  <strong>您尚未建立健康檔案！</strong> 請先在下方填寫性別、體重等數據以啟用卡路里赤字與 AI 飲食追蹤。
                </div>
              </div>
            )}
            
            {renderContent()}
          </>
        )}
      </main>

      {/* 底部浮動導航（極簡設計，移動端友善） */}
      <nav className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-slate-900/80 backdrop-blur-lg border border-slate-800 px-3 py-2 rounded-2xl shadow-2xl flex items-center gap-1.5">
        <button
          onClick={() => setActiveTab('dashboard')}
          disabled={!hasProfile}
          className={`flex items-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
            activeTab === 'dashboard'
              ? 'bg-brand-green text-white shadow-lg shadow-brand-green/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <LayoutDashboard className="w-4 h-4" />
          <span className="hidden sm:inline">儀表板</span>
        </button>
        
        <button
          onClick={() => setActiveTab('meals')}
          disabled={!hasProfile}
          className={`flex items-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
            activeTab === 'meals'
              ? 'bg-brand-green text-white shadow-lg shadow-brand-green/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span className="hidden sm:inline">飲食日誌</span>
        </button>

        <button
          onClick={() => setActiveTab('weight')}
          disabled={!hasProfile}
          className={`flex items-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs transition-all disabled:opacity-30 disabled:cursor-not-allowed ${
            activeTab === 'weight'
              ? 'bg-brand-green text-white shadow-lg shadow-brand-green/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <Scale className="w-4 h-4" />
          <span className="hidden sm:inline">體重追蹤</span>
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`flex items-center gap-2 py-2.5 px-4 rounded-xl font-bold text-xs transition-all ${
            activeTab === 'profile'
              ? 'bg-brand-green text-white shadow-lg shadow-brand-green/20'
              : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
          }`}
        >
          <Settings className="w-4 h-4" />
          <span className="hidden sm:inline">健康設定</span>
        </button>
      </nav>

      {/* AI 飲食辨識 Dialog */}
      <MealDialog 
        isOpen={isMealDialogOpen} 
        onClose={() => setIsMealDialogOpen(false)} 
        uploadFile={uploadFile}
        onMealLogged={handleMealLogged}
      />
    </div>
  );
}
