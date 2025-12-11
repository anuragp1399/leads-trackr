import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { getLeads, addLead, updateLead, deleteLead } from '../services/leads';

export const useLeads = () => {
    const { user } = useAuth();
    const [leads, setLeads] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchLeads = useCallback(async () => {
        if (!user) return;
        setLoading(true);
        try {
            const data = await getLeads(user.uid);
            setLeads(data);
            setError('');
        } catch (err) {
            setError('Failed to fetch leads: ' + err.message);
        } finally {
            setLoading(false);
        }
    }, [user]);

    useEffect(() => {
        fetchLeads();
    }, [fetchLeads]);

    const add = async (leadData) => {
        try {
            await addLead(user.uid, leadData);
            await fetchLeads(); // Refresh list
        } catch (err) {
            throw err;
        }
    };

    const update = async (id, leadData) => {
        try {
            await updateLead(id, leadData);
            await fetchLeads();
        } catch (err) {
            throw err;
        }
    };

    const remove = async (id) => {
        try {
            await deleteLead(id);
            await fetchLeads();
        } catch (err) {
            throw err;
        }
    };

    return { leads, loading, error, add, update, remove, refresh: fetchLeads };
};
