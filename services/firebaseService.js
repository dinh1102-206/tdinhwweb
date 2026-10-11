const fs = require('fs');
const path = require('path');
const { initializeApp, cert, getApps } = require('firebase-admin/app');
const { getFirestore, FieldValue } = require('firebase-admin/firestore');

let firestore = null;
let isFirebaseEnabled = false;

function initFirebase() {
  try {
    const rootDir = path.join(__dirname, '..');
    let keyPath = path.join(rootDir, 'firebase-key.json');
    let serviceAccount = null;

    if (fs.existsSync(keyPath)) {
      serviceAccount = require(keyPath);
      console.log('🔥 Loading Firebase key from firebase-key.json');
    } else {
      // Find any firebase admin json file in root
      const files = fs.readdirSync(rootDir);
      const foundKeyFile = files.find(f => f.endsWith('.json') && (f.includes('firebase-adminsdk') || f.includes('guitar-mien-phi')));
      if (foundKeyFile) {
        keyPath = path.join(rootDir, foundKeyFile);
        serviceAccount = require(keyPath);
        console.log(`🔥 Loading Firebase key from ${foundKeyFile}`);
      } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
        serviceAccount = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        console.log('🔥 Loading Firebase key from env FIREBASE_SERVICE_ACCOUNT');
      }
    }

    if (serviceAccount) {
      if (!getApps().length) {
        initializeApp({
          credential: cert(serviceAccount)
        });
      }
      firestore = getFirestore();
      isFirebaseEnabled = true;
      console.log('✅ Firebase Cloud Firestore initialized successfully! (Project: ' + (serviceAccount.project_id || 'guitar-mien-phi') + ')');
    } else {
      console.log('ℹ️ Firebase key not found. Falling back to local database.');
    }
  } catch (err) {
    console.error('⚠️ Firebase Initialization error:', err.message);
    isFirebaseEnabled = false;
  }
}



// Auto init on require
initFirebase();

module.exports = {
  isFirebaseEnabled: () => isFirebaseEnabled,
  getFirestore: () => firestore,

  // Helper Firestore methods

  async findOrCreateUser({ id, username, avatar, freeCredits }) {
    if (!isFirebaseEnabled || !firestore) return null;
    const ref = firestore.collection('users').doc(String(id));
    const doc = await ref.get();

    if (!doc.exists) {
      const newUser = {
        id: String(id),
        username: username || 'User',
        avatar: avatar || '',
        credits: Number(freeCredits) || 50,
        createdAt: new Date().toISOString(),
        history: [{ type: 'free_signup', amount: Number(freeCredits) || 50, at: new Date().toISOString() }]
      };
      await ref.set(newUser);
      return { user: newUser, isNew: true };
    } else {
      const userData = doc.data();
      userData.username = username || userData.username;
      userData.avatar = avatar || userData.avatar;
      await ref.update({ username: userData.username, avatar: userData.avatar });
      return { user: userData, isNew: false };
    }
  },

  async getUser(id) {
    if (!isFirebaseEnabled || !firestore) return null;
    const doc = await firestore.collection('users').doc(String(id)).get();
    return doc.exists ? doc.data() : null;
  },

  async addCredits(id, amount, type = 'purchase') {
    if (!isFirebaseEnabled || !firestore) return null;
    const ref = firestore.collection('users').doc(String(id));
    const doc = await ref.get();
    if (!doc.exists) throw new Error('User not found in Firebase');

    const data = doc.data();
    const creditsDelta = Number(amount) || 0; // FieldValue.increment: không ghi đè khi có request đồng thời
    const historyItem = { type, amount: Number(amount), at: new Date().toISOString() };
    
    await ref.update({
      credits: FieldValue.increment(creditsDelta),
      history: FieldValue.arrayUnion(historyItem)
    });


    // Also record separate transaction doc for audit
    await firestore.collection('transactions').add({
      userId: String(id),
      username: data.username,
      amount: Number(amount),
      type,
      createdAt: new Date().toISOString()
    });

    const fresh = await ref.get();
    return fresh.exists ? fresh.data() : null;
  },

  async spendCredits(id, amount, reason = 'usage') {
    if (!isFirebaseEnabled || !firestore) return null;
    const ref = firestore.collection('users').doc(String(id));
    const doc = await ref.get();
    if (!doc.exists) return null;

    const data = doc.data();
    if ((data.credits || 0) < amount) return null;
    const creditsDelta = -(Number(amount) || 0);
    const historyItem = { type: reason, amount: -Number(amount), at: new Date().toISOString() };

    await ref.update({
      credits: FieldValue.increment(creditsDelta),
      history: FieldValue.arrayUnion(historyItem)
    });

    await firestore.collection('transactions').add({
      userId: String(id),
      username: data.username,
      amount: -Number(amount),
      type: reason,
      createdAt: new Date().toISOString()
    });

    const fresh = await ref.get();
    return fresh.exists ? fresh.data() : null;
  },

  async saveSession(ownerId, sessionData) {
    if (!isFirebaseEnabled || !firestore) return null;
    // KHÔNG đẩy token thô lên cloud: chỉ lưu bản xem trước để tránh rò rỉ credential.
    const { token, ...safeData } = sessionData || {};
    const tokenPreview = token ? `${String(token).slice(0, 10)}…${String(token).slice(-4)}` : '';
    await firestore.collection('sessions').doc(String(safeData.id)).set({
      ownerId: String(ownerId),
      ...safeData,
      tokenPreview,
      updatedAt: new Date().toISOString()
    });
  },

  async deleteSession(sessionId) {
    if (!isFirebaseEnabled || !firestore) return null;
    await firestore.collection('sessions').doc(String(sessionId)).delete();
  },

  // -------------------------------------------------------------
  // PARTNER SERVERS FIRESTORE STORAGE
  // -------------------------------------------------------------
  async getPartnerServers() {
    if (!isFirebaseEnabled || !firestore) return null;
    try {
      const snap = await firestore.collection('partner_servers').orderBy('createdAt', 'desc').get();
      if (snap.empty) {
        // Thử tìm document dạng array partners nếu lưu nguyên mảng
        const docSnap = await firestore.collection('system_config').doc('partners').get();
        if (docSnap.exists) {
          return docSnap.data().partners || [];
        }
        return null;
      }
      return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (err) {
      console.error('[FIRESTORE] Lỗi lấy partner servers:', err.message);
      return null;
    }
  },

  async savePartnerServers(partnersList) {
    if (!isFirebaseEnabled || !firestore || !Array.isArray(partnersList)) return null;
    try {
      const batch = firestore.batch();
      // Lưu bản snapshot đầy đủ
      const docRef = firestore.collection('system_config').doc('partners');
      batch.set(docRef, { partners: partnersList, updatedAt: new Date().toISOString() });

      // Lưu từng server đối tác
      for (const p of partnersList) {
        if (!p || !p.id) continue;
        const ref = firestore.collection('partner_servers').doc(String(p.id));
        batch.set(ref, {
          name: p.name || 'Discord Server',
          icon: p.icon || '',
          banner: p.banner || '',
          inviteUrl: p.inviteUrl || '',
          memberCount: Number(p.memberCount) || 100,
          onlineCount: Number(p.onlineCount) || 20,
          description: p.description || '',
          verified: Boolean(p.verified),
          updatedAt: new Date().toISOString()
        }, { merge: true });
      }
      await batch.commit();
      console.log(`[FIRESTORE] Đã đồng bộ ${partnersList.length} server đối tác lên Cloud!`);
      return true;
    } catch (err) {
      console.error('[FIRESTORE] Lỗi lưu partner servers:', err.message);
      return false;
    }
  },

  async deletePartnerServer(id) {
    if (!isFirebaseEnabled || !firestore || !id) return null;
    try {
      await firestore.collection('partner_servers').doc(String(id)).delete();
      // Cập nhật lại doc tổng hợp
      const docSnap = await firestore.collection('system_config').doc('partners').get();
      if (docSnap.exists) {
        let list = docSnap.data().partners || [];
        list = list.filter(p => p.id !== id);
        await firestore.collection('system_config').doc('partners').set({ partners: list, updatedAt: new Date().toISOString() });
      }
      return true;
    } catch (err) {
      console.error('[FIRESTORE] Lỗi xóa partner server:', err.message);
      return false;
    }
  },

  // -------------------------------------------------------------
  // BOT VR CONFIG FIRESTORE STORAGE
  // -------------------------------------------------------------
  async getBotVrConfig() {
    if (!isFirebaseEnabled || !firestore) return null;
    try {
      const docSnap = await firestore.collection('system_config').doc('bot_vr').get();
      return docSnap.exists ? docSnap.data() : null;
    } catch (err) {
      console.error('[FIRESTORE] Lỗi đọc cấu hình bot_vr:', err.message);
      return null;
    }
  },

  async saveBotVrConfig(config) {
    if (!isFirebaseEnabled || !firestore || !config) return null;
    try {
      await firestore.collection('system_config').doc('bot_vr').set({
        ...config,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      console.log('[FIRESTORE] Đã đồng bộ cấu hình Bot VR lên Cloud!');
      return true;
    } catch (err) {
      console.error('[FIRESTORE] Lỗi lưu cấu hình bot_vr:', err.message);
      return false;
    }
  },

  // -------------------------------------------------------------
  // SETTINGS FIRESTORE STORAGE
  // -------------------------------------------------------------
  async getSettings() {
    if (!isFirebaseEnabled || !firestore) return null;
    try {
      const docSnap = await firestore.collection('system_config').doc('app_settings').get();
      return docSnap.exists ? docSnap.data() : null;
    } catch (err) {
      console.error('[FIRESTORE] Lỗi đọc app_settings:', err.message);
      return null;
    }
  },

  async saveSettings(settings) {
    if (!isFirebaseEnabled || !firestore || !settings) return null;
    try {
      await firestore.collection('system_config').doc('app_settings').set({
        ...settings,
        updatedAt: new Date().toISOString()
      }, { merge: true });
      return true;
    } catch (err) {
      console.error('[FIRESTORE] Lỗi lưu app_settings:', err.message);
      return false;
    }
  }
};

