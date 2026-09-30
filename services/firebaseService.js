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
    const newCredits = (data.credits || 0) + Number(amount);
    const historyItem = { type, amount: Number(amount), at: new Date().toISOString() };
    
    await ref.update({
      credits: newCredits,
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

    data.credits = newCredits;
    return data;
  },

  async spendCredits(id, amount, reason = 'usage') {
    if (!isFirebaseEnabled || !firestore) return null;
    const ref = firestore.collection('users').doc(String(id));
    const doc = await ref.get();
    if (!doc.exists) return null;

    const data = doc.data();
    if ((data.credits || 0) < amount) return null;
    const newCredits = (data.credits || 0) - Number(amount);
    const historyItem = { type: reason, amount: -Number(amount), at: new Date().toISOString() };

    await ref.update({
      credits: newCredits,
      history: FieldValue.arrayUnion(historyItem)
    });

    await firestore.collection('transactions').add({
      userId: String(id),
      username: data.username,
      amount: -Number(amount),
      type: reason,
      createdAt: new Date().toISOString()
    });

    data.credits = newCredits;
    return data;
  },

  async saveSession(ownerId, sessionData) {
    if (!isFirebaseEnabled || !firestore) return null;
    await firestore.collection('sessions').doc(String(sessionData.id)).set({
      ownerId: String(ownerId),
      ...sessionData,
      updatedAt: new Date().toISOString()
    });
  },

  async deleteSession(sessionId) {
    if (!isFirebaseEnabled || !firestore) return null;
    await firestore.collection('sessions').doc(String(sessionId)).delete();
  }
};
