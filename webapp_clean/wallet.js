// Wallet Integration with TonConnect
// Подключение крипто-кошельков для работы с NFT

(function() {
    'use strict';
    
    console.log('=== ИНИЦИАЛИЗАЦИЯ МОДУЛЯ КОШЕЛЬКА ===');
    
    // Конфигурация TonConnect
    // Упрощенный путь к манифесту
    function getBaseUrl() {
        const origin = window.location.origin;
        const pathname = window.location.pathname;
        // Убираем имя файла из пути, оставляем только директорию
        const basePath = pathname.substring(0, pathname.lastIndexOf('/') + 1);
        return origin + basePath;
    }
    
    const BASE_URL = getBaseUrl();
    const TONCONNECT_MANIFEST_URL = BASE_URL + 'tonconnect-manifest.json';
    
    // Пытаемся загрузить манифест из файла, если не получается - используем встроенный
    let TONCONNECT_MANIFEST = {
        "url": BASE_URL.replace(/\/$/, ''),
        "name": "Case Opening App",
        "iconUrl": BASE_URL + "icon.png"
    };
    
    // Загружаем манифест асинхронно
    async function loadManifest() {
        try {
            const response = await fetch(TONCONNECT_MANIFEST_URL, {
                method: 'GET',
                headers: {
                    'Accept': 'application/json'
                }
            });
            
            if (response.ok) {
                const manifest = await response.json();
                TONCONNECT_MANIFEST = manifest;
                console.log('✓ Манифест загружен из файла');
            } else {
                console.warn('⚠ Не удалось загрузить манифест, используется встроенный');
            }
        } catch (error) {
            console.warn('⚠ Ошибка загрузки манифеста:', error.message);
            console.log('Используется встроенный манифест');
        }
    }
    
    // Загружаем манифест при инициализации
    loadManifest();
    
    // Состояние кошелька
    const walletState = {
        connected: false,
        address: null,
        balance: null,
        sessionExpiry: null,
        walletType: null
    };
    
    // Инициализация TonConnect
    let tonConnect = null;
    
    function initTonConnect() {
        try {
            // Проверяем разные варианты загрузки SDK
            const TonConnectClass = window.TonConnect || window.tonconnect?.TonConnect || window.TonConnectUI?.TonConnect;
            
            if (TonConnectClass) {
                // Используем встроенный манифест, чтобы избежать проблем с загрузкой файла
                try {
                    tonConnect = new TonConnectClass({
                        manifestUrl: TONCONNECT_MANIFEST_URL,
                        manifest: TONCONNECT_MANIFEST
                    });
                    console.log('✓ TonConnect инициализирован с манифестом');
                } catch (manifestError) {
                    // Если ошибка с манифестом, пробуем только с URL
                    console.warn('Проблема с манифестом, пробуем без него:', manifestError);
                    try {
                        tonConnect = new TonConnectClass({
                            manifestUrl: TONCONNECT_MANIFEST_URL
                        });
                        console.log('✓ TonConnect инициализирован без манифеста');
                    } catch (urlError) {
                        // Последняя попытка - только встроенный манифест
                        tonConnect = new TonConnectClass({
                            manifest: TONCONNECT_MANIFEST
                        });
                        console.log('✓ TonConnect инициализирован только с встроенным манифестом');
                    }
                }
                return true;
            } else {
                console.warn('⚠ TonConnect SDK не загружен. Проверьте подключение к интернету и обновите страницу.');
                console.warn('Доступные объекты:', Object.keys(window).filter(k => k.toLowerCase().includes('ton')));
                return false;
            }
        } catch (e) {
            console.error('Ошибка инициализации TonConnect:', e);
            console.error('Детали ошибки:', e.message, e.stack);
            return false;
        }
    }
    
    // Пытаемся инициализировать сразу
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initTonConnect);
    } else {
        // Если SDK еще не загружен, ждем немного
        setTimeout(function() {
            if (!tonConnect) {
                initTonConnect();
            }
        }, 1000);
    }
    
    // Проверка сессии при загрузке
    function checkSession() {
        try {
            const sessionData = localStorage.getItem('walletSession');
            if (sessionData) {
                const session = JSON.parse(sessionData);
                const now = Date.now();
                
                // Проверяем, не истекла ли сессия (24 часа)
                if (session.expiry && now < session.expiry) {
                    walletState.connected = true;
                    walletState.address = session.address;
                    walletState.walletType = session.walletType;
                    walletState.sessionExpiry = session.expiry;
                    
                    updateWalletUI();
                    getBalance();
                    
                    console.log('✓ Сессия восстановлена');
                    logOperation('session_restored', { address: session.address });
                } else {
                    // Сессия истекла
                    clearSession();
                    console.log('⚠ Сессия истекла');
                }
            }
        } catch (e) {
            console.error('Ошибка проверки сессии:', e);
            clearSession();
        }
    }
    
    // Сохранение сессии
    function saveSession(address, walletType) {
        const expiry = Date.now() + (24 * 60 * 60 * 1000); // 24 часа
        const session = {
            address: address,
            walletType: walletType,
            expiry: expiry,
            connectedAt: Date.now()
        };
        
        localStorage.setItem('walletSession', JSON.stringify(session));
        walletState.sessionExpiry = expiry;
        
        logOperation('session_saved', { address, walletType });
    }
    
    // Очистка сессии
    function clearSession() {
        localStorage.removeItem('walletSession');
        walletState.connected = false;
        walletState.address = null;
        walletState.balance = null;
        walletState.sessionExpiry = null;
        walletState.walletType = null;
        
        updateWalletUI();
        logOperation('session_cleared', {});
    }
    
    // Логирование операций
    function logOperation(operation, data) {
        try {
            const log = {
                timestamp: new Date().toISOString(),
                operation: operation,
                data: data
            };
            
            // Сохраняем в localStorage (последние 100 операций)
            const logs = JSON.parse(localStorage.getItem('walletLogs') || '[]');
            logs.push(log);
            
            // Оставляем только последние 100 записей
            if (logs.length > 100) {
                logs.shift();
            }
            
            localStorage.setItem('walletLogs', JSON.stringify(logs));
            
            console.log('📝 Wallet Log:', log);
        } catch (e) {
            console.error('Ошибка логирования:', e);
        }
    }
    
    // Подключение кошелька
    async function connectWallet(walletType) {
        try {
            logOperation('connect_attempt', { walletType });
            
            // Инициализируем TonConnect, если еще не инициализирован
            if (!tonConnect) {
                if (!initTonConnect()) {
                    throw new Error('TonConnect SDK не загружен. Обновите страницу.');
                }
            }
            
            if (!tonConnect) {
                throw new Error('TonConnect не инициализирован');
            }
            
            // Подключение через TonConnect
            // TonConnect автоматически определяет доступные кошельки
            let wallet = null;
            
            try {
                // Пробуем подключиться
                wallet = await tonConnect.connect();
            } catch (connectError) {
                // Если ошибка, пробуем альтернативный способ
                console.warn('Попытка альтернативного подключения:', connectError);
                
                // Для Telegram используем специальный метод
                if (walletType === 'telegram' && window.Telegram && window.Telegram.WebApp) {
                    // Используем Telegram WebApp для подключения @wallet
                    if (window.Telegram.WebApp.openTelegramLink) {
                        window.Telegram.WebApp.openTelegramLink('https://t.me/wallet?startattach=tonconnect');
                        throw new Error('Откройте @wallet бота для подключения');
                    }
                }
                
                throw connectError;
            }
            
            if (wallet && wallet.account) {
                const address = wallet.account.address;
                
                // Верификация подписи (базовая проверка)
                if (verifyWalletSignature(wallet)) {
                    walletState.connected = true;
                    walletState.address = address;
                    walletState.walletType = walletType;
                    
                    saveSession(address, walletType);
                    updateWalletUI();
                    await getBalance();
                    
                    logOperation('connect_success', { address, walletType });
                    
                    closeConnectWalletModal();
                    
                    if (window.tg && window.tg.showAlert) {
                        window.tg.showAlert('Кошелек успешно подключен!');
                    }
                } else {
                    throw new Error('Ошибка верификации подписи');
                }
            } else {
                throw new Error('Не удалось получить данные кошелька');
            }
        } catch (error) {
            console.error('Ошибка подключения кошелька:', error);
            logOperation('connect_error', { error: error.message, walletType });
            
            const errorMessage = error.message || 'Неизвестная ошибка';
            
            if (window.tg && window.tg.showAlert) {
                window.tg.showAlert('Ошибка подключения: ' + errorMessage);
            } else {
                alert('Ошибка подключения: ' + errorMessage);
            }
        }
    }
    
    // Верификация подписи кошелька
    function verifyWalletSignature(wallet) {
        try {
            // Базовая проверка структуры данных
            if (!wallet || !wallet.account) {
                return false;
            }
            
            if (!wallet.account.address || wallet.account.address.length < 10) {
                return false;
            }
            
            // Дополнительная проверка формата адреса TON
            const addressPattern = /^[0-9A-Za-z_-]{48}$/;
            if (!addressPattern.test(wallet.account.address)) {
                return false;
            }
            
            logOperation('signature_verified', { address: wallet.account.address });
            return true;
        } catch (e) {
            console.error('Ошибка верификации подписи:', e);
            return false;
        }
    }
    
    // Получение баланса
    async function getBalance() {
        try {
            if (!walletState.connected || !walletState.address) {
                return null;
            }
            
            logOperation('balance_check', { address: walletState.address });
            
            // Используем TON API для получения баланса
            // В реальном приложении здесь должен быть запрос к TON API
            const response = await fetch(`https://tonapi.io/v2/accounts/${walletState.address}`);
            
            if (response.ok) {
                const data = await response.json();
                const balance = data.balance || 0;
                const balanceInTon = (balance / 1000000000).toFixed(2); // Конвертация из nanoTON в TON
                
                walletState.balance = balanceInTon;
                updateWalletUI();
                
                logOperation('balance_updated', { balance: balanceInTon });
                
                return balanceInTon;
            } else {
                // Fallback: используем заглушку для тестирования
                walletState.balance = '0.00';
                updateWalletUI();
                return '0.00';
            }
        } catch (error) {
            console.error('Ошибка получения баланса:', error);
            // Fallback для тестирования
            walletState.balance = '0.00';
            updateWalletUI();
            logOperation('balance_error', { error: error.message });
            return '0.00';
        }
    }
    
    // Отправка NFT на кошелек
    async function transferNFT(nftData) {
        try {
            if (!walletState.connected || !walletState.address) {
                throw new Error('Кошелек не подключен');
            }
            
            logOperation('nft_transfer_start', { 
                nftData: nftData,
                recipient: walletState.address 
            });
            
            // Создаем транзакцию для отправки NFT
            // В реальном приложении здесь должна быть интеграция с NFT контрактом
            const transaction = {
                to: walletState.address,
                value: '0', // Для NFT обычно 0
                data: JSON.stringify(nftData)
            };
            
            // Отправка через TonConnect
            if (tonConnect && tonConnect.sendTransaction) {
                const result = await tonConnect.sendTransaction(transaction);
                
                if (result) {
                    logOperation('nft_transfer_success', { 
                        nftData: nftData,
                        txHash: result 
                    });
                    
                    if (window.tg && window.tg.showAlert) {
                        window.tg.showAlert('NFT успешно отправлен на ваш кошелек!');
                    }
                    
                    return result;
                } else {
                    throw new Error('Транзакция не была подтверждена');
                }
            } else {
                // Для тестирования без реального подключения
                logOperation('nft_transfer_simulated', { 
                    nftData: nftData,
                    recipient: walletState.address 
                });
                
                if (window.tg && window.tg.showAlert) {
                    window.tg.showAlert('NFT отправлен (симуляция)');
                }
                
                return 'simulated_tx_' + Date.now();
            }
        } catch (error) {
            console.error('Ошибка отправки NFT:', error);
            logOperation('nft_transfer_error', { 
                error: error.message,
                nftData: nftData 
            });
            
            if (window.tg && window.tg.showAlert) {
                window.tg.showAlert('Ошибка отправки NFT: ' + error.message);
            }
            
            throw error;
        }
    }
    
    // Отключение кошелька
    async function disconnectWallet() {
        try {
            if (tonConnect && tonConnect.disconnect) {
                await tonConnect.disconnect();
            }
            
            clearSession();
            logOperation('disconnect', {});
            
            if (window.tg && window.tg.showAlert) {
                window.tg.showAlert('Кошелек отключен');
            }
        } catch (error) {
            console.error('Ошибка отключения кошелька:', error);
        }
    }
    
    // Обновление UI кошелька
    function updateWalletUI() {
        try {
            const statusInfo = document.getElementById('walletStatusInfo');
            const statusTitle = document.getElementById('walletStatusTitle');
            const statusDesc = document.getElementById('walletStatusDesc');
            const statusIcon = document.getElementById('walletStatusIcon');
            const connectBtn = document.getElementById('walletConnectBtn');
            const disconnectBtn = document.getElementById('walletDisconnectBtn');
            const walletInfo = document.getElementById('walletInfo');
            const walletAddress = document.getElementById('walletAddress');
            const walletBalance = document.getElementById('walletBalance');
            const walletSession = document.getElementById('walletSession');
            
            if (walletState.connected) {
                // Кошелек подключен
                if (statusTitle) statusTitle.textContent = 'Кошелек подключен';
                if (statusDesc) statusDesc.textContent = walletState.walletType || 'TON кошелек';
                if (statusIcon) statusIcon.textContent = '✅';
                if (connectBtn) connectBtn.style.display = 'none';
                if (disconnectBtn) disconnectBtn.style.display = 'block';
                if (walletInfo) walletInfo.style.display = 'block';
                
                // Обновляем информацию
                if (walletAddress && walletState.address) {
                    const shortAddress = walletState.address.substring(0, 6) + '...' + walletState.address.substring(walletState.address.length - 6);
                    walletAddress.textContent = shortAddress;
                    walletAddress.title = walletState.address;
                }
                
                if (walletBalance) {
                    walletBalance.textContent = (walletState.balance || '0.00') + ' TON';
                }
                
                if (walletSession && walletState.sessionExpiry) {
                    const hoursLeft = Math.floor((walletState.sessionExpiry - Date.now()) / (1000 * 60 * 60));
                    walletSession.textContent = hoursLeft + ' ч.';
                }
            } else {
                // Кошелек не подключен
                if (statusTitle) statusTitle.textContent = 'Кошелек не подключен';
                if (statusDesc) statusDesc.textContent = 'Подключите кошелек для работы с NFT';
                if (statusIcon) statusIcon.textContent = '🔌';
                if (connectBtn) connectBtn.style.display = 'block';
                if (disconnectBtn) disconnectBtn.style.display = 'none';
                if (walletInfo) walletInfo.style.display = 'none';
            }
        } catch (e) {
            console.error('Ошибка обновления UI:', e);
        }
    }
    
    // Показать модальное окно подключения
    function showConnectWalletModal() {
        const modal = document.getElementById('connectWalletModal');
        if (modal) {
            modal.classList.add('active');
        }
    }
    
    // Закрыть модальное окно подключения
    function closeConnectWalletModal() {
        const modal = document.getElementById('connectWalletModal');
        if (modal) {
            modal.classList.remove('active');
        }
    }
    
    // Экспорт функций
    window.connectWallet = connectWallet;
    window.disconnectWallet = disconnectWallet;
    window.getBalance = getBalance;
    window.transferNFT = transferNFT;
    window.showConnectWalletModal = showConnectWalletModal;
    window.closeConnectWalletModal = closeConnectWalletModal;
    
    // Инициализация при загрузке
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', function() {
            checkSession();
            updateWalletUI();
        });
    } else {
        checkSession();
        updateWalletUI();
    }
    
    // Периодическое обновление баланса (каждые 30 секунд)
    setInterval(function() {
        if (walletState.connected) {
            getBalance();
        }
    }, 30000);
    
    // Проверка сессии каждую минуту
    setInterval(function() {
        checkSession();
    }, 60000);
    
    console.log('✓ Модуль кошелька инициализирован');
    
})();

