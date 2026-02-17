import React, { createContext, useContext, useState, useEffect } from 'react';
import { workspaceApi } from '../services/api';

const WorkspaceContext = createContext();

export function useWorkspace() {
    return useContext(WorkspaceContext);
}

export function WorkspaceProvider({ children }) {
    const [data, setData] = useState({ employees: [], departments: [], reports: [] });
    const [loading, setLoading] = useState(true);

    const refreshData = async () => {
        try {
            const result = await workspaceApi.getWorkspace();
            setData(result);
        } catch (error) {
            console.error('Failed to sync with enterprise core:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshData();
    }, []);

    return (
        <WorkspaceContext.Provider value={{ ...data, loading, refreshData }}>
            {children}
        </WorkspaceContext.Provider>
    );
}
