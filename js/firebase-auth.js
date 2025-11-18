/**
 * Firebase Authentication Module
 * 用户认证和数据管理
 */

class FirebaseAuthManager {
    constructor() {
        this.auth = null;
        this.db = null;
        this.currentUser = null;
        this.onAuthCallback = null;

        // Wait for Firebase to be initialized
        this.initPromise = this.waitForFirebase();
    }

    /**
     * 等待Firebase初始化完成
     */
    async waitForFirebase() {
        return new Promise((resolve) => {
            const checkFirebase = () => {
                if (window.firebaseAuth && window.firebaseDB && window.firebaseModules) {
                    this.auth = window.firebaseAuth;
                    this.db = window.firebaseDB;
                    this.modules = window.firebaseModules;
                    console.log('✅ FirebaseAuthManager initialized');

                    // 启用Firestore离线持久化
                    this.enableOfflinePersistence();

                    resolve();
                } else {
                    setTimeout(checkFirebase, 100);
                }
            };
            checkFirebase();
        });
    }

    /**
     * 启用Firestore离线持久化
     */
    async enableOfflinePersistence() {
        try {
            const { enableIndexedDbPersistence } = this.modules;
            if (enableIndexedDbPersistence) {
                await enableIndexedDbPersistence(this.db);
                console.log('✅ Firestore离线持久化已启用');
            }
        } catch (err) {
            if (err.code === 'failed-precondition') {
                console.warn('⚠️ 多个标签页打开，离线持久化仅在一个标签页中有效');
            } else if (err.code === 'unimplemented') {
                console.warn('⚠️ 当前浏览器不支持离线持久化');
            } else {
                console.error('❌ 启用离线持久化失败:', err);
            }
        }
    }

    /**
     * 设置认证状态变化回调
     */
    setAuthCallback(callback) {
        this.onAuthCallback = callback;
    }

    /**
     * 监听认证状态变化
     */
    async observeAuthState() {
        await this.initPromise;

        this.modules.onAuthStateChanged(this.auth, async (user) => {
            if (user) {
                console.log('✅ 用户已登录:', user.email);
                this.currentUser = user;

                // 加载用户资料
                const profile = await this.getUserProfile(user.uid);

                if (this.onAuthCallback) {
                    this.onAuthCallback(true, { ...user, profile });
                }
            } else {
                console.log('❌ 用户未登录');
                this.currentUser = null;

                if (this.onAuthCallback) {
                    this.onAuthCallback(false, null);
                }
            }
        });
    }

    /**
     * 将手机号转换为邮箱格式
     * 例: 13800138000 -> 13800138000@besv.app
     */
    phoneToEmail(phone) {
        // 移除所有非数字字符
        const cleanPhone = phone.replace(/\D/g, '');
        return `${cleanPhone}@besv.app`;
    }

    /**
     * 用户登录
     * @param {string} phone - 手机号
     * @param {string} password - 密码
     */
    async login(phone, password) {
        await this.initPromise;

        try {
            const email = this.phoneToEmail(phone);
            console.log('🔐 尝试登录:', email);

            const userCredential = await this.modules.signInWithEmailAndPassword(
                this.auth,
                email,
                password
            );

            console.log('✅ 登录成功:', userCredential.user.uid);
            return { success: true, user: userCredential.user };

        } catch (error) {
            console.error('❌ 登录失败:', error.code, error.message);

            // 如果用户不存在,自动注册
            if (error.code === 'auth/user-not-found' || error.code === 'auth/invalid-credential') {
                console.log('📝 用户不存在,尝试自动注册...');
                return await this.register(phone, password);
            }

            return {
                success: false,
                error: this.getErrorMessage(error.code)
            };
        }
    }

    /**
     * 用户注册
     * @param {string} phone - 手机号
     * @param {string} password - 密码
     */
    async register(phone, password) {
        await this.initPromise;

        try {
            const email = this.phoneToEmail(phone);
            console.log('📝 创建新用户:', email);

            const userCredential = await this.modules.createUserWithEmailAndPassword(
                this.auth,
                email,
                password
            );

            const user = userCredential.user;
            console.log('✅ 用户创建成功:', user.uid);

            // 创建用户资料
            await this.createUserProfile(user.uid, phone);

            return { success: true, user };

        } catch (error) {
            console.error('❌ 注册失败:', error.code, error.message);
            return {
                success: false,
                error: this.getErrorMessage(error.code)
            };
        }
    }

    /**
     * 创建用户资料
     */
    async createUserProfile(uid, phone) {
        await this.initPromise;

        try {
            const userRef = this.modules.doc(this.db, 'users', uid);
            const profile = {
                phone: phone,
                displayName: `骑行者${phone.slice(-4)}`,
                avatar: '👤',
                coins: 100, // 新用户赠送100骑行币
                totalDistance: 0,
                totalRides: 0,
                totalDuration: 0,
                // 排行榜周统计字段
                weeklyDistance: 0,
                weeklyRides: 0,
                lastWeekReset: this.modules.Timestamp.now(),
                createdAt: this.modules.Timestamp.now(),
                lastLoginAt: this.modules.Timestamp.now()
            };

            await this.modules.setDoc(userRef, profile);
            console.log('✅ 用户资料创建成功');

            return profile;
        } catch (error) {
            console.error('❌ 创建用户资料失败:', error);
            throw error;
        }
    }

    /**
     * 获取用户资料
     */
    async getUserProfile(uid) {
        await this.initPromise;

        try {
            const userRef = this.modules.doc(this.db, 'users', uid);
            const docSnap = await this.modules.getDoc(userRef);

            if (docSnap.exists()) {
                return docSnap.data();
            } else {
                console.warn('⚠️ 用户资料不存在');
                return null;
            }
        } catch (error) {
            console.error('❌ 获取用户资料失败:', error);
            return null;
        }
    }

    /**
     * 更新用户资料
     */
    async updateUserProfile(uid, updates) {
        await this.initPromise;

        try {
            const userRef = this.modules.doc(this.db, 'users', uid);
            await this.modules.setDoc(userRef, updates, { merge: true });
            console.log('✅ 用户资料更新成功');
            return true;
        } catch (error) {
            console.error('❌ 更新用户资料失败:', error);
            return false;
        }
    }

    /**
     * 保存骑行记录到云端
     */
    async saveRideRecord(rideData) {
        await this.initPromise;

        if (!this.currentUser) {
            console.warn('⚠️ 用户未登录,无法保存骑行记录');
            return { success: false, error: '用户未登录' };
        }

        try {
            const uid = this.currentUser.uid;
            const rideId = `ride_${Date.now()}`;

            // 保存骑行记录
            const rideRef = this.modules.doc(this.db, 'users', uid, 'rides', rideId);
            const rideRecord = {
                ...rideData,
                userId: uid,
                createdAt: this.modules.Timestamp.now()
            };

            await this.modules.setDoc(rideRef, rideRecord);
            console.log('✅ 骑行记录保存成功:', rideId);

            // 更新用户统计
            await this.updateUserStats(uid, rideData);

            return { success: true, rideId };

        } catch (error) {
            console.error('❌ 保存骑行记录失败:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * 更新用户统计数据
     */
    async updateUserStats(uid, rideData) {
        try {
            const userRef = this.modules.doc(this.db, 'users', uid);
            const userDoc = await this.modules.getDoc(userRef);

            if (userDoc.exists()) {
                const currentData = userDoc.data();
                const updates = {
                    totalDistance: (currentData.totalDistance || 0) + rideData.distance,
                    totalRides: (currentData.totalRides || 0) + 1,
                    totalDuration: (currentData.totalDuration || 0) + rideData.duration,
                    lastRideAt: this.modules.Timestamp.now()
                };

                await this.modules.setDoc(userRef, updates, { merge: true });
                console.log('✅ 用户统计更新成功');

                // 同时更新周统计
                await this.updateWeeklyStats(uid, rideData);
            }
        } catch (error) {
            console.error('❌ 更新用户统计失败:', error);
        }
    }

    /**
     * 获取骑行历史记录
     */
    async getRideHistory(limitCount = 20) {
        await this.initPromise;

        if (!this.currentUser) {
            console.warn('⚠️ 用户未登录');
            return [];
        }

        try {
            const uid = this.currentUser.uid;
            const ridesRef = this.modules.collection(this.db, 'users', uid, 'rides');
            const q = this.modules.query(
                ridesRef,
                this.modules.orderBy('createdAt', 'desc'),
                this.modules.limit(limitCount)
            );

            const querySnapshot = await this.modules.getDocs(q);
            const rides = [];

            querySnapshot.forEach((doc) => {
                rides.push({
                    id: doc.id,
                    ...doc.data()
                });
            });

            console.log(`✅ 加载了 ${rides.length} 条骑行记录`);
            return rides;

        } catch (error) {
            console.error('❌ 获取骑行历史失败:', error);
            return [];
        }
    }

    /**
     * 获取本周排行榜
     * @param {number} limitCount - 返回前N名
     */
    async getTopRidersByWeekly(limitCount = 20) {
        await this.initPromise;

        try {
            const usersRef = this.modules.collection(this.db, 'users');
            const q = this.modules.query(
                usersRef,
                this.modules.orderBy('weeklyDistance', 'desc'),
                this.modules.limit(limitCount)
            );

            const querySnapshot = await this.modules.getDocs(q);
            const riders = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                riders.push({
                    uid: doc.id,
                    displayName: data.displayName,
                    avatar: data.avatar,
                    weeklyDistance: data.weeklyDistance || 0,
                    weeklyRides: data.weeklyRides || 0
                });
            });

            console.log(`✅ 加载了本周排行榜前 ${riders.length} 名`);
            return riders;

        } catch (error) {
            console.error('❌ 获取本周排行榜失败:', error);
            return [];
        }
    }

    /**
     * 获取总榜排行榜
     * @param {number} limitCount - 返回前N名
     */
    async getTopRidersByTotal(limitCount = 20) {
        await this.initPromise;

        try {
            const usersRef = this.modules.collection(this.db, 'users');
            const q = this.modules.query(
                usersRef,
                this.modules.orderBy('totalDistance', 'desc'),
                this.modules.limit(limitCount)
            );

            const querySnapshot = await this.modules.getDocs(q);
            const riders = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                riders.push({
                    uid: doc.id,
                    displayName: data.displayName,
                    avatar: data.avatar,
                    totalDistance: data.totalDistance || 0,
                    totalRides: data.totalRides || 0
                });
            });

            console.log(`✅ 加载了总榜排行榜前 ${riders.length} 名`);
            return riders;

        } catch (error) {
            console.error('❌ 获取总榜排行榜失败:', error);
            return [];
        }
    }

    /**
     * 获取用户排名
     * @param {string} uid - 用户ID
     * @param {string} rankType - 排名类型: 'weekly' 或 'total'
     */
    async getUserRank(uid, rankType = 'weekly') {
        await this.initPromise;

        try {
            const field = rankType === 'weekly' ? 'weeklyDistance' : 'totalDistance';

            // 获取目标用户的距离
            const userRef = this.modules.doc(this.db, 'users', uid);
            const userDoc = await this.modules.getDoc(userRef);

            if (!userDoc.exists()) {
                return { rank: null, distance: 0 };
            }

            const userData = userDoc.data();
            const userDistance = userData[field] || 0;

            // 查询距离比目标用户多的用户数量
            const usersRef = this.modules.collection(this.db, 'users');
            const q = this.modules.query(
                usersRef,
                this.modules.where(field, '>', userDistance)
            );

            const querySnapshot = await this.modules.getDocs(q);
            const rank = querySnapshot.size + 1;

            console.log(`✅ 用户${rankType}排名: 第${rank}名`);
            return { rank, distance: userDistance };

        } catch (error) {
            console.error('❌ 获取用户排名失败:', error);
            return { rank: null, distance: 0 };
        }
    }

    /**
     * 检查并重置周统计（如果需要）
     * @param {Object} userData - 用户数据
     * @returns {boolean} - 是否需要重置
     */
    needsWeeklyReset(userData) {
        if (!userData.lastWeekReset) {
            return true; // 旧用户没有该字段，需要初始化
        }

        const lastReset = userData.lastWeekReset.toDate();
        const now = new Date();

        // 计算上次重置是周几（0=周日, 1=周一, ...）
        const lastResetDay = lastReset.getDay();
        const currentDay = now.getDay();

        // 如果跨越了周一（currentDay=1），或者已经超过7天
        const daysSinceReset = Math.floor((now - lastReset) / (1000 * 60 * 60 * 24));

        // 如果已经过了一周，或者跨越了周一
        if (daysSinceReset >= 7) {
            return true;
        }

        // 检查是否跨越了周一
        if (lastResetDay !== 1 && currentDay === 1 && daysSinceReset > 0) {
            return true;
        }

        // 如果上次重置不是周一，且现在已经是周一之后
        if (lastResetDay > currentDay && daysSinceReset > 0) {
            return true;
        }

        return false;
    }

    /**
     * 更新周统计（包含自动周重置）
     * @param {string} uid - 用户ID
     * @param {Object} rideData - 骑行数据
     */
    async updateWeeklyStats(uid, rideData) {
        try {
            const userRef = this.modules.doc(this.db, 'users', uid);
            const userDoc = await this.modules.getDoc(userRef);

            if (!userDoc.exists()) {
                console.warn('⚠️ 用户不存在');
                return;
            }

            const userData = userDoc.data();

            // 检查是否需要重置周统计
            const needReset = this.needsWeeklyReset(userData);

            let updates;
            if (needReset) {
                // 需要重置：清零周统计，然后添加本次骑行
                console.log('🔄 检测到跨周，重置周统计');
                updates = {
                    weeklyDistance: rideData.distance,
                    weeklyRides: 1,
                    lastWeekReset: this.modules.Timestamp.now()
                };
            } else {
                // 不需要重置：累加周统计
                updates = {
                    weeklyDistance: (userData.weeklyDistance || 0) + rideData.distance,
                    weeklyRides: (userData.weeklyRides || 0) + 1
                };
            }

            await this.modules.setDoc(userRef, updates, { merge: true });
            console.log('✅ 周统计更新成功');

        } catch (error) {
            console.error('❌ 更新周统计失败:', error);
        }
    }

    /**
     * 退出登录
     */
    async logout() {
        await this.initPromise;

        try {
            await this.modules.signOut(this.auth);
            console.log('✅ 退出登录成功');
            return { success: true };
        } catch (error) {
            console.error('❌ 退出登录失败:', error);
            return { success: false, error: error.message };
        }
    }

    /**
     * 获取友好的错误消息
     */
    getErrorMessage(errorCode) {
        const errorMessages = {
            'auth/invalid-email': '邮箱格式不正确',
            'auth/user-disabled': '该账号已被禁用',
            'auth/user-not-found': '用户不存在',
            'auth/wrong-password': '密码错误',
            'auth/email-already-in-use': '该手机号已被注册',
            'auth/weak-password': '密码强度太弱(至少6位)',
            'auth/network-request-failed': '网络连接失败',
            'auth/too-many-requests': '请求过于频繁,请稍后再试',
            'auth/invalid-credential': '手机号或密码错误'
        };

        return errorMessages[errorCode] || '发生未知错误';
    }

    /**
     * 获取当前用户
     */
    getCurrentUser() {
        return this.currentUser;
    }

    /**
     * 检查是否已登录
     */
    isLoggedIn() {
        return this.currentUser !== null;
    }
}

// 创建全局实例
window.firebaseAuthManager = new FirebaseAuthManager();
console.log('✅ FirebaseAuthManager 模块加载完成');
