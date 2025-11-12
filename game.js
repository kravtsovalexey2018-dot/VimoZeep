// Основной объект игры
const VimoZeep = {
    // Состояние игры
    currentScreen: 'main-menu',
    musicEnabled: true,
    worlds: [],
    achievements: [
        { id: 1, name: "Первый шаг", description: "Создайте свой первый мир", unlocked: false },
        { id: 2, name: "Исследователь", description: "Проведите 10 минут в игре", unlocked: false },
        { id: 3, name: "Строитель", description: "Создайте 3 мира", unlocked: false },
        { id: 4, name: "Ветеран", description: "Проведите 1 час в игре", unlocked: false }
    ],
    currentWorld: null,
    playTime: 0,
    playTimer: null,
    gamePaused: false,
    saves: [],
    autoSaveTimer: null,
    
    // Инициализация игры
    init: function() {
        console.log('Инициализация игры...');
        this.loadData();
        this.setupEventListeners();
        this.updateWorldsList();
        this.updateAchievementsList();
        
        // Запуск фоновой музыки
        this.playBackgroundMusic();
        
        // Запуск автосохранения
        this.startAutoSave();
        
        console.log('Игра инициализирована!');
    },
    
    // Загрузка данных из localStorage
    loadData: function() {
        try {
            const savedWorlds = localStorage.getItem('vimozeep_worlds');
            const savedAchievements = localStorage.getItem('vimozeep_achievements');
            const savedSettings = localStorage.getItem('vimozeep_settings');
            const savedSaves = localStorage.getItem('vimozeep_saves');
            
            if (savedWorlds) {
                this.worlds = JSON.parse(savedWorlds);
            }
            
            if (savedAchievements) {
                this.achievements = JSON.parse(savedAchievements);
            }
            
            if (savedSettings) {
                const settings = JSON.parse(savedSettings);
                this.musicEnabled = settings.musicEnabled !== undefined ? settings.musicEnabled : true;
                const musicToggle = document.getElementById('music-toggle');
                if (musicToggle) {
                    musicToggle.checked = this.musicEnabled;
                }
            }
            
            if (savedSaves) {
                this.saves = JSON.parse(savedSaves);
            }
        } catch (error) {
            console.error('Ошибка загрузки данных:', error);
        }
    },
    
    // Сохранение данных в localStorage
    saveData: function() {
        try {
            localStorage.setItem('vimozeep_worlds', JSON.stringify(this.worlds));
            localStorage.setItem('vimozeep_achievements', JSON.stringify(this.achievements));
            localStorage.setItem('vimozeep_settings', JSON.stringify({
                musicEnabled: this.musicEnabled
            }));
            localStorage.setItem('vimozeep_saves', JSON.stringify(this.saves));
        } catch (error) {
            console.error('Ошибка сохранения данных:', error);
        }
    },
    
    // Настройка обработчиков событий
    setupEventListeners: function() {
        console.log('Настройка обработчиков событий...');
        
        // Главное меню
        this.addListener('play-button', 'click', () => this.showScreen('worlds-screen'));
        this.addListener('achievements-button', 'click', () => this.showScreen('achievements-screen'));
        this.addListener('settings-button', 'click', () => this.showScreen('settings-screen'));
        this.addListener('exit-button', 'click', () => this.exitGame());
        
        // Кнопки назад
        this.addListener('worlds-back-button', 'click', () => this.showScreen('main-menu'));
        this.addListener('achievements-back-button', 'click', () => this.showScreen('main-menu'));
        this.addListener('settings-back-button', 'click', () => this.backFromSettings());
        this.addListener('load-game-back-button', 'click', () => this.showScreen('game-screen'));
        
        // Создание мира
        this.addListener('create-world-btn', 'click', () => this.showCreateWorldModal());
        this.addListener('cancel-create-world', 'click', () => this.hideCreateWorldModal());
        this.addListener('confirm-create-world', 'click', () => this.createWorld());
        
        // Настройки
        this.addListener('music-toggle', 'change', (e) => this.toggleMusic(e.target.checked));
        
        // Внутриигровое меню
        this.addListener('game-menu-button', 'click', () => this.toggleIngameMenu());
        this.addListener('resume-button', 'click', () => this.toggleIngameMenu());
        this.addListener('ingame-settings-button', 'click', () => {
            this.toggleIngameMenu();
            this.showScreen('settings-screen');
        });
        this.addListener('save-game-button', 'click', () => this.showSaveGameModal());
        this.addListener('load-game-button', 'click', () => this.showLoadGameScreen());
        this.addListener('exit-to-menu-button', 'click', () => this.exitToMainMenu());
        
        // Сохранение игры
        this.addListener('cancel-save-game', 'click', () => this.hideSaveGameModal());
        this.addListener('confirm-save-game', 'click', () => this.saveGame());
        
        // Обработка Enter
        this.addListener('world-name-input', 'keypress', (e) => {
            if (e.key === 'Enter') this.createWorld();
        });
        this.addListener('save-name-input', 'keypress', (e) => {
            if (e.key === 'Enter') this.saveGame();
        });
        
        console.log('Обработчики событий настроены!');
    },
    
    // Вспомогательная функция для добавления обработчиков
    addListener: function(id, event, handler) {
        const element = document.getElementById(id);
        if (element) {
            element.addEventListener(event, handler);
            console.log(`Обработчик добавлен для: ${id}`);
        } else {
            console.warn(`Элемент не найден: ${id}`);
        }
    },
    
    // Переключение экранов
    showScreen: function(screenId) {
        console.log(`Переключение на экран: ${screenId}`);
        
        // Скрыть все экраны
        const screens = document.querySelectorAll('.screen');
        screens.forEach(screen => {
            screen.classList.remove('active');
        });
        
        // Показать нужный экран
        const targetScreen = document.getElementById(screenId);
        if (targetScreen) {
            targetScreen.classList.add('active');
            this.currentScreen = screenId;
            
            // Обновить списки при показе соответствующих экранов
            if (screenId === 'worlds-screen') {
                this.updateWorldsList();
            } else if (screenId === 'achievements-screen') {
                this.updateAchievementsList();
            } else if (screenId === 'load-game-screen') {
                this.updateSavesList();
            }
            
            // Если показываем игровой экран, скрываем внутриигровое меню
            if (screenId === 'game-screen') {
                this.hideIngameMenu();
            }
        } else {
            console.error(`Экран не найден: ${screenId}`);
        }
    },
    
    // Назад из настроек (возврат в мини-меню если были из игры)
    backFromSettings: function() {
        if (this.currentScreen === 'settings-screen') {
            // Если мы в игре, возвращаемся в мини-меню
            if (document.getElementById('game-screen').classList.contains('active')) {
                this.showIngameMenu();
            } else {
                // Иначе возвращаемся в главное меню
                this.showScreen('main-menu');
            }
        }
    },
    
    // Показать модальное окно создания мира
    showCreateWorldModal: function() {
        console.log('Показать модальное окно создания мира');
        const modal = document.getElementById('create-world-modal');
        if (modal) {
            modal.classList.add('active');
            const input = document.getElementById('world-name-input');
            if (input) {
                input.value = '';
                input.focus();
            }
        }
    },
    
    // Скрыть модальное окно создания мира
    hideCreateWorldModal: function() {
        console.log('Скрыть модальное окно создания мира');
        const modal = document.getElementById('create-world-modal');
        if (modal) {
            modal.classList.remove('active');
        }
    },
    
    // Создать новый мир
    createWorld: function() {
        const input = document.getElementById('world-name-input');
        if (!input) return;
        
        const worldName = input.value.trim();
        
        if (worldName === '') {
            alert('Пожалуйста, введите название мира');
            return;
        }
        
        const newWorld = {
            id: Date.now(),
            name: worldName,
            created: new Date().toISOString(),
            lastPlayed: new Date().toISOString(),
            totalPlayTime: 0
        };
        
        this.worlds.push(newWorld);
        this.saveData();
        this.updateWorldsList();
        this.hideCreateWorldModal();
        this.unlockAchievement(1);
        this.startWorld(newWorld);
        
        console.log(`Мир создан: ${worldName}`);
    },
    
    // Обновление списка миров
    updateWorldsList: function() {
        const worldsList = document.getElementById('worlds-list');
        if (!worldsList) return;
        
        worldsList.innerHTML = '';
        
        if (this.worlds.length === 0) {
            worldsList.innerHTML = '<p style="text-align: center; color: #888;">У вас пока нет миров</p>';
            return;
        }
        
        this.worlds.forEach(world => {
            const worldElement = document.createElement('div');
            worldElement.classList.add('world-item');
            worldElement.addEventListener('click', () => this.startWorld(world));
            
            const createdDate = new Date(world.created);
            const lastPlayedDate = new Date(world.lastPlayed);
            
            worldElement.innerHTML = `
                <div class="world-name">${world.name}</div>
                <div class="world-details">
                    <div>Создан: ${createdDate.toLocaleDateString()}</div>
                    <div>Последний вход: ${lastPlayedDate.toLocaleDateString()}</div>
                    <div>Всего времени: ${this.formatPlayTime(world.totalPlayTime)}</div>
                </div>
            `;
            
            worldsList.appendChild(worldElement);
        });
    },
    
    // Запуск мира с автозагрузкой последнего сохранения
    startWorld: function(world) {
        console.log(`Запуск мира: ${world.name}`);
        this.currentWorld = world;
        
        // Поиск последнего автосохранения для этого мира
        const worldSaves = this.saves.filter(save => save.worldId === world.id);
        const lastAutoSave = worldSaves.find(save => save.isAutoSave);
        
        if (lastAutoSave) {
            // Загружаем автосохранение
            console.log('Автозагрузка сохранения:', lastAutoSave.name);
            this.playTime = lastAutoSave.playTime;
            this.currentWorld.totalPlayTime = lastAutoSave.totalPlayTime - this.playTime;
        } else {
            // Нет сохранений, начинаем с начала
            this.playTime = 0;
        }
        
        const worldNameElement = document.getElementById('current-world-name');
        const playTimeElement = document.getElementById('play-time');
        
        if (worldNameElement) worldNameElement.textContent = world.name;
        if (playTimeElement) playTimeElement.textContent = `Время: ${this.formatPlayTime(this.currentWorld.totalPlayTime + this.playTime)}`;
        
        this.startPlayTimer();
        this.showScreen('game-screen');
        this.startGameplay();
        
        world.lastPlayed = new Date().toISOString();
        this.saveData();
        
        if (lastAutoSave) {
            this.showNotification(`Автосохранение загружено!`);
        }
    },
    
    // Запуск таймера игрового времени
    startPlayTimer: function() {
        this.stopPlayTimer(); // Остановить предыдущий таймер, если есть
        
        this.playTimer = setInterval(() => {
            this.playTime++;
            const playTimeElement = document.getElementById('play-time');
            if (playTimeElement) {
                playTimeElement.textContent = `Время: ${this.formatPlayTime(this.currentWorld.totalPlayTime + this.playTime)}`;
            }
        }, 1000);
    },
    
    // Остановка таймера игрового времени
    stopPlayTimer: function() {
        if (this.playTimer) {
            clearInterval(this.playTimer);
            this.playTimer = null;
        }
    },
    
    // Форматирование времени игры
    formatPlayTime: function(seconds) {
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes}:${remainingSeconds < 10 ? '0' : ''}${remainingSeconds}`;
    },
    
    // Запуск игрового процесса
    startGameplay: function() {
        const canvas = document.getElementById('game-canvas');
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        const container = canvas.parentElement;
        
        if (container) {
            canvas.width = container.clientWidth;
            canvas.height = container.clientHeight;
        }
        
        // Загрузка изображения центра управления
        const controlCenter = new Image();
        controlCenter.src = 'https://avatars.mds.yandex.net/i?id=33567b10485daa6b7deabbae90a3d71d_l-4076029-images-thumbs&n=13';
        
        const gameLoop = () => {
            ctx.fillStyle = 'rgba(10, 10, 42, 0.2)';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            if (controlCenter.complete && controlCenter.naturalWidth > 0) {
                const scale = Math.min(canvas.width / controlCenter.width, canvas.height / controlCenter.height) * 0.8;
                const width = controlCenter.width * scale;
                const height = controlCenter.height * scale;
                const x = (canvas.width - width) / 2;
                const y = (canvas.height - height) / 2;
                
                ctx.drawImage(controlCenter, x, y, width, height);
            } else {
                // Пока изображение загружается, показываем заглушку
                ctx.fillStyle = '#2a2a5a';
                ctx.fillRect(canvas.width * 0.1, canvas.height * 0.1, canvas.width * 0.8, canvas.height * 0.8);
                
                ctx.fillStyle = '#4d79ff';
                ctx.font = '16px Arial';
                ctx.textAlign = 'center';
                ctx.fillText('Загрузка центра управления...', canvas.width / 2, canvas.height / 2);
            }
            
            if (this.currentScreen === 'game-screen' && !this.gamePaused) {
                requestAnimationFrame(gameLoop);
            }
        };
        
        gameLoop();
    },
    
    // Переключение внутриигрового меню
    toggleIngameMenu: function() {
        const ingameMenu = document.getElementById('ingame-menu');
        if (!ingameMenu) return;
        
        if (ingameMenu.classList.contains('active')) {
            this.hideIngameMenu();
        } else {
            this.showIngameMenu();
        }
    },
    
    // Показать внутриигровое меню
    showIngameMenu: function() {
        const ingameMenu = document.getElementById('ingame-menu');
        if (ingameMenu) {
            ingameMenu.classList.add('active');
            this.gamePaused = true;
        }
    },
    
    // Скрыть внутриигровое меню
    hideIngameMenu: function() {
        const ingameMenu = document.getElementById('ingame-menu');
        if (ingameMenu) {
            ingameMenu.classList.remove('active');
            this.gamePaused = false;
            
            if (this.currentScreen === 'game-screen') {
                this.startGameplay();
            }
        }
    },
    
    // Показать модальное окно сохранения игры
    showSaveGameModal: function() {
        const modal = document.getElementById('save-game-modal');
        if (modal) {
            modal.classList.add('active');
            const input = document.getElementById('save-name-input');
            if (input) {
                input.value = '';
                input.focus();
            }
        }
    },
    
    // Скрыть модальное окно сохранения игры
    hideSaveGameModal: function() {
        const modal = document.getElementById('save-game-modal');
        if (modal) {
            modal.classList.remove('active');
        }
    },
    
    // Сохранение игры
    saveGame: function() {
        const input = document.getElementById('save-name-input');
        if (!input) return;
        
        const saveName = input.value.trim();
        
        if (saveName === '') {
            alert('Пожалуйста, введите название сохранения');
            return;
        }
        
        const newSave = {
            id: Date.now(),
            name: saveName,
            worldId: this.currentWorld.id,
            worldName: this.currentWorld.name,
            timestamp: new Date().toISOString(),
            playTime: this.playTime,
            totalPlayTime: this.currentWorld.totalPlayTime + this.playTime
        };
        
        this.saves.push(newSave);
        this.saveData();
        this.hideSaveGameModal();
        this.hideIngameMenu();
        this.showNotification('Игра успешно сохранена!');
    },
    
    // Автосохранение
    startAutoSave: function() {
        this.autoSaveTimer = setInterval(() => {
            if (this.currentScreen === 'game-screen' && this.currentWorld) {
                // Удаляем предыдущее автосохранение для этого мира
                this.saves = this.saves.filter(save => !save.isAutoSave || save.worldId !== this.currentWorld.id);
                
                const autoSave = {
                    id: Date.now(),
                    name: 'Автосохранение',
                    worldId: this.currentWorld.id,
                    worldName: this.currentWorld.name,
                    timestamp: new Date().toISOString(),
                    playTime: this.playTime,
                    totalPlayTime: this.currentWorld.totalPlayTime + this.playTime,
                    isAutoSave: true
                };
                
                this.saves.push(autoSave);
                this.saveData();
                console.log('Автосохранение выполнено');
            }
        }, 25000);
    },
    
    // Показать экран загрузки сохранений
    showLoadGameScreen: function() {
        this.showScreen('load-game-screen');
    },
    
    // Обновление списка сохранений
    updateSavesList: function() {
        const savesList = document.getElementById('saves-list');
        if (!savesList) return;
        
        savesList.innerHTML = '';
        
        const worldSaves = this.saves.filter(save => save.worldId === this.currentWorld.id);
        
        if (worldSaves.length === 0) {
            savesList.innerHTML = '<p style="text-align: center; color: #888;">Нет сохранений для этого мира</p>';
            return;
        }
        
        worldSaves.forEach(save => {
            const saveElement = document.createElement('div');
            saveElement.classList.add('save-item');
            saveElement.addEventListener('click', () => this.loadGame(save));
            
            const saveDate = new Date(save.timestamp);
            
            saveElement.innerHTML = `
                <div class="save-name">
                    ${save.name}
                    ${save.isAutoSave ? '<span class="auto-save-badge">Авто</span>' : ''}
                </div>
                <div class="save-details">
                    <div>Создано: ${saveDate.toLocaleDateString()} ${saveDate.toLocaleTimeString()}</div>
                    <div>Время в игре: ${this.formatPlayTime(save.totalPlayTime)}</div>
                </div>
            `;
            
            savesList.appendChild(saveElement);
        });
    },
    
    // Загрузка игры
    loadGame: function(save) {
        this.playTime = save.playTime;
        this.currentWorld.totalPlayTime = save.totalPlayTime - this.playTime;
        
        const playTimeElement = document.getElementById('play-time');
        if (playTimeElement) {
            playTimeElement.textContent = `Время: ${this.formatPlayTime(save.totalPlayTime)}`;
        }
        
        this.saveData();
        this.showScreen('game-screen');
        this.showNotification(`Игра "${save.name}" загружена!`);
    },
    
    // Выход в главное меню
    exitToMainMenu: function() {
        if (confirm('Вы уверены, что хотите выйти в главное меню? Несохраненный прогресс будет потерян.')) {
            this.stopPlayTimer();
            
            if (this.currentWorld) {
                this.currentWorld.totalPlayTime += this.playTime;
                this.saveData();
            }
            
            this.gamePaused = false;
            this.currentWorld = null;
            this.playTime = 0;
            this.showScreen('main-menu');
        }
    },
    
    // Показать уведомление
    showNotification: function(message) {
        const notification = document.createElement('div');
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.background = 'linear-gradient(135deg, #4d79ff, #3366cc)';
        notification.style.color = 'white';
        notification.style.padding = '15px 20px';
        notification.style.borderRadius = '10px';
        notification.style.boxShadow = '0 5px 15px rgba(0,0,0,0.3)';
        notification.style.zIndex = '1000';
        notification.style.transform = 'translateX(300px)';
        notification.style.transition = 'transform 0.3s ease';
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(300px)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    },
    
    // Обновление списка достижений
    updateAchievementsList: function() {
        const achievementsList = document.getElementById('achievements-list');
        if (!achievementsList) return;
        
        achievementsList.innerHTML = '';
        
        this.achievements.forEach(achievement => {
            const achievementElement = document.createElement('div');
            achievementElement.classList.add('achievement-item');
            
            if (achievement.unlocked) {
                achievementElement.style.opacity = '1';
            } else {
                achievementElement.style.opacity = '0.5';
            }
            
            achievementElement.innerHTML = `
                <div class="achievement-icon">🏆</div>
                <div class="achievement-info">
                    <div class="achievement-name">${achievement.name}</div>
                    <div class="achievement-desc">${achievement.description}</div>
                </div>
            `;
            
            achievementsList.appendChild(achievementElement);
        });
    },
    
    // Разблокировка достижения
    unlockAchievement: function(achievementId) {
        const achievement = this.achievements.find(a => a.id === achievementId);
        if (achievement && !achievement.unlocked) {
            achievement.unlocked = true;
            this.saveData();
            this.updateAchievementsList();
            this.showAchievementNotification(achievement.name);
        }
    },
    
    // Проверка достижений, связанных с временем
    checkTimeBasedAchievements: function() {
        const totalPlayTime = this.worlds.reduce((total, world) => total + world.totalPlayTime, 0);
        if (totalPlayTime >= 600 && !this.achievements[1].unlocked) {
            this.unlockAchievement(2);
        }
        
        if (totalPlayTime >= 3600 && !this.achievements[3].unlocked) {
            this.unlockAchievement(4);
        }
        
        if (this.worlds.length >= 3 && !this.achievements[2].unlocked) {
            this.unlockAchievement(3);
        }
    },
    
    // Показать уведомление о достижении
    showAchievementNotification: function(achievementName) {
        const notification = document.createElement('div');
        notification.style.position = 'fixed';
        notification.style.top = '20px';
        notification.style.right = '20px';
        notification.style.background = 'linear-gradient(135deg, #4d79ff, #3366cc)';
        notification.style.color = 'white';
        notification.style.padding = '15px 20px';
        notification.style.borderRadius = '10px';
        notification.style.boxShadow = '0 5px 15px rgba(0,0,0,0.3)';
        notification.style.zIndex = '1000';
        notification.style.transform = 'translateX(300px)';
        notification.style.transition = 'transform 0.3s ease';
        notification.innerHTML = `
            <div style="font-weight: bold;">Достижение разблокировано!</div>
            <div>${achievementName}</div>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);
        
        setTimeout(() => {
            notification.style.transform = 'translateX(300px)';
            setTimeout(() => {
                if (document.body.contains(notification)) {
                    document.body.removeChild(notification);
                }
            }, 300);
        }, 3000);
    },
    
    // Включение/выключение музыки
    toggleMusic: function(enabled) {
        this.musicEnabled = enabled;
        this.saveData();
        
        if (this.musicEnabled) {
            this.playBackgroundMusic();
        } else {
            this.stopBackgroundMusic();
        }
    },
    
    // Воспроизведение фоновой музыки
    playBackgroundMusic: function() {
        const music = document.getElementById('background-music');
        if (this.musicEnabled && music) {
            music.volume = 0.5;
            music.play().catch(error => {
                console.log('Автовоспроизведение заблокировано:', error);
                this.showNotification('Нажмите на экран для включения музыки');
            });
            console.log('Фоновая музыка включена');
        }
    },
    
    // Остановка фоновой музыки
    stopBackgroundMusic: function() {
        const music = document.getElementById('background-music');
        if (music) {
            music.pause();
            console.log('Фоновая музыка выключена');
        }
    },
    
    // Выход из игры
    exitGame: function() {
        if (confirm('Вы уверены, что хотите выйти из игры?')) {
            alert('Спасибо за игру! Возвращайтесь скорее!');
        }
    }
};

// Создание звездного неба
function createStars(containerId, count) {
    const container = document.getElementById(containerId);
    if (!container) {
        console.warn(`Контейнер для звезд не найден: ${containerId}`);
        return;
    }
    
    for (let i = 0; i < count; i++) {
        const star = document.createElement('div');
        star.classList.add('star');
        
        const size = Math.random() * 3 + 1;
        star.style.width = `${size}px`;
        star.style.height = `${size}px`;
        star.style.left = `${Math.random() * 100}%`;
        star.style.top = `${Math.random() * 100}%`;
        star.style.animationDelay = `${Math.random() * 5}s`;
        
        container.appendChild(star);
    }
}

// Инициализация игры
function initGame() {
    console.log('Запуск инициализации игры...');
    
    try {
        // Создание звездного неба для каждого экрана
        createStars('stars', 100);
        createStars('stars-worlds', 80);
        createStars('stars-achievements', 80);
        createStars('stars-settings', 80);
        createStars('stars-game', 150);
        createStars('stars-load', 80);
        
        VimoZeep.init();
        
        // Интеграция с Telegram WebApp
        if (window.Telegram && window.Telegram.WebApp) {
            Telegram.WebApp.expand();
            Telegram.WebApp.ready();
        }
        
        // Обработка клика для разблокировки автовоспроизведения музыки
        document.body.addEventListener('click', function() {
            if (VimoZeep.musicEnabled) {
                const music = document.getElementById('background-music');
                if (music && music.paused) {
                    music.play().then(() => {
                        console.log('Музыка разблокирована после клика');
                    }).catch(error => {
                        console.log('Ошибка воспроизведения музыки:', error);
                    });
                }
            }
        });
        
        console.log('Игра полностью загружена!');
    } catch (error) {
        console.error('Критическая ошибка при инициализации игры:', error);
    }
}

// Запуск игры при загрузке страницы
document.addEventListener('DOMContentLoaded', initGame);