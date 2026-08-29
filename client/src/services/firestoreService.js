import {
  doc,
  setDoc,
  getDoc,
  collection,
  addDoc,
  query,
  where,
  getDocs,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../firebase';

/**
 * Creates or updates a farmer profile in Firestore.
 * Collection: 'farmers'
 * Document ID: userId (Firebase Auth UID)
 */
export async function createFarmerProfile(userId, farmerData = {}) {
  if (!db || !userId) return null;
  try {
    const farmerRef = doc(db, 'farmers', userId);
    const profilePayload = {
      id: userId,
      name: farmerData.name || '',
      email: farmerData.email || '',
      preferredLanguage: farmerData.preferredLanguage || 'en',
      createdAt: farmerData.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await setDoc(farmerRef, profilePayload, { merge: true });
    return { id: userId, ...profilePayload };
  } catch (error) {
    console.error('Error creating farmer profile in Firestore:', error);
    throw error;
  }
}

/**
 * Retrieves a farmer profile by user ID.
 */
export async function getFarmerProfile(userId) {
  if (!db || !userId) return null;
  try {
    const farmerRef = doc(db, 'farmers', userId);
    const docSnap = await getDoc(farmerRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting farmer profile from Firestore:', error);
    throw error;
  }
}

/**
 * Creates a new farm document in Firestore.
 * Collection: 'farms'
 * Security: request.resource.data.farmerId == request.auth.uid
 */
export async function createFarm(farmData) {
  if (!db) throw new Error('Firestore is not initialized.');
  try {
    const farmsCollection = collection(db, 'farms');
    const payload = {
      farmerId: farmData.farmerId,
      name: farmData.name || 'My Farm',
      locationLat: farmData.locationLat !== undefined ? farmData.locationLat : 17.385,
      locationLng: farmData.locationLng !== undefined ? farmData.locationLng : 78.4867,
      soilType: farmData.soilType || 'loamy',
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(farmsCollection, payload);
    return { id: docRef.id, ...payload };
  } catch (error) {
    console.error('Error creating farm in Firestore:', error);
    throw error;
  }
}

/**
 * Retrieves all farms belonging to a specific farmer.
 */
export async function getFarms(farmerId) {
  if (!db || !farmerId) return [];
  try {
    const farmsCollection = collection(db, 'farms');
    const q = query(farmsCollection, where('farmerId', '==', farmerId));
    const querySnapshot = await getDocs(q);
    const farms = [];
    querySnapshot.forEach((doc) => {
      farms.push({ id: doc.id, ...doc.data() });
    });
    return farms;
  } catch (error) {
    console.error('Error getting farms from Firestore:', error);
    throw error;
  }
}

/**
 * Creates a new crop record in Firestore.
 * Collection: 'crops'
 * Security: isFarmOwner(request.resource.data.farmId)
 */
export async function createCrop(cropData) {
  if (!db) throw new Error('Firestore is not initialized.');
  try {
    const cropsCollection = collection(db, 'crops');
    const payload = {
      farmId: cropData.farmId,
      cropType: cropData.cropType || 'Rice',
      plantingDate: cropData.plantingDate || new Date().toISOString().split('T')[0],
      farmSizeAcres: Number(cropData.farmSizeAcres) || 1,
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(cropsCollection, payload);
    return { id: docRef.id, ...payload };
  } catch (error) {
    console.error('Error creating crop in Firestore:', error);
    throw error;
  }
}

/**
 * Retrieves all crops associated with a specific farm.
 */
export async function getCrops(farmId) {
  if (!db || !farmId) return [];
  try {
    const cropsCollection = collection(db, 'crops');
    const q = query(cropsCollection, where('farmId', '==', farmId));
    const querySnapshot = await getDocs(q);
    const crops = [];
    querySnapshot.forEach((doc) => {
      crops.push({ id: doc.id, ...doc.data() });
    });
    return crops;
  } catch (error) {
    console.error('Error getting crops from Firestore:', error);
    throw error;
  }
}

/**
 * Creates an immutable diagnosis record in Firestore.
 * Collection: 'diagnoses'
 * Security: isCropOwner(request.resource.data.cropId)
 */
export async function createDiagnosisRecord(diagnosisData) {
  if (!db) return null;
  try {
    const diagnosesCollection = collection(db, 'diagnoses');
    const payload = {
      cropId: diagnosisData.cropId || 'crop_default',
      disease: diagnosisData.disease || 'Healthy Leaf',
      confidence: Number(diagnosisData.confidence) || 90,
      severity: diagnosisData.severity || 'Low',
      spotRatio: Number(diagnosisData.spotRatio) || 0,
      weatherSnapshot: diagnosisData.weather || null,
      advisoryActions: Array.isArray(diagnosisData.advice) ? diagnosisData.advice : [],
      createdAt: serverTimestamp()
    };
    const docRef = await addDoc(diagnosesCollection, payload);
    return { id: docRef.id, ...payload, createdAt: new Date().toISOString() };
  } catch (error) {
    console.warn('Note: Could not persist diagnosis to Firestore client-side:', error.message);
    return null;
  }
}

/**
 * Retrieves diagnosis records for a specific crop from Firestore.
 */
export async function getDiagnosesForCrop(cropId) {
  if (!db || !cropId) return [];
  try {
    const diagnosesCollection = collection(db, 'diagnoses');
    const q = query(diagnosesCollection, where('cropId', '==', cropId));
    const querySnapshot = await getDocs(q);
    const records = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      let createdAtIso = new Date().toISOString();
      if (data.createdAt && typeof data.createdAt.toDate === 'function') {
        createdAtIso = data.createdAt.toDate().toISOString();
      }
      records.push({
        id: doc.id,
        ...data,
        createdAt: createdAtIso
      });
    });
    records.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return records;
  } catch (error) {
    console.warn('Firestore diagnosis query note:', error.message);
    return [];
  }
}
