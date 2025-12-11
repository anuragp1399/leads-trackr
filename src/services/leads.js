import { collection, addDoc, updateDoc, deleteDoc, doc, getDocs, query, where, Timestamp, orderBy } from "firebase/firestore";
import { db } from "../firebase";

const LEADS_COLLECTION = "leads";

export const addLead = async (userId, leadData) => {
    try {
        return await addDoc(collection(db, LEADS_COLLECTION), {
            ...leadData,
            userId,
            createdAt: Timestamp.now(),
            updatedAt: Timestamp.now(),
        });
    } catch (error) {
        throw error; // Let UI handle errors
    }
};

export const updateLead = async (id, leadData) => {
    try {
        const leadRef = doc(db, LEADS_COLLECTION, id);
        return await updateDoc(leadRef, {
            ...leadData,
            updatedAt: Timestamp.now(),
        });
    } catch (error) {
        throw error;
    }
};

export const deleteLead = async (id) => {
    try {
        const leadRef = doc(db, LEADS_COLLECTION, id);
        return await deleteDoc(leadRef);
    } catch (error) {
        throw error;
    }
};

export const getLeads = async (userId) => {
    try {
        const q = query(
            collection(db, LEADS_COLLECTION),
            where("userId", "==", userId),
            orderBy("createdAt", "desc")
        );
        const querySnapshot = await getDocs(q);
        return querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
    } catch (error) {
        throw error;
    }
};
