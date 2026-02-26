import React, { createContext, useContext, useState, useEffect } from 'react';
import { workspaceApi } from '../services/api';
import { mockData } from '../data/mockData';

const WorkspaceContext = createContext();

export function useWorkspace() {
    return useContext(WorkspaceContext);
}

export function WorkspaceProvider({ children }) {
    const [data, setData] = useState({ employees: [], departments: [], reports: [] });
    const [loading, setLoading] = useState(true);
    const [syncError, setSyncError] = useState(null);
    const [usingMockData, setUsingMockData] = useState(false);

    const refreshData = async () => {
        setLoading(true);
        try {
            const result = await workspaceApi.getWorkspace();
            setData(result);
            setSyncError(null);
            setUsingMockData(false);
        } catch (error) {
            const message = String(error?.message || '');
            const isAuthError = /bearer token|invalid or expired token|token|unauthorized|401/i.test(message);

            if (isAuthError) {
                try {
                    const authEmployees = await workspaceApi.getLoginEmployees();
                    setData({
                        employees: authEmployees.employees || [],
                        departments: [],
                        reports: [],
                    });
                    setSyncError('Login required to load full workspace');
                    setUsingMockData(false);
                } catch (loginDataError) {
                    console.error('Failed to load employee login directory:', loginDataError);
                    setData({ ...mockData, reports: [] });
                    setSyncError(loginDataError?.message || 'Backend unavailable');
                    setUsingMockData(true);
                }
            } else {
                console.error('Failed to sync with enterprise core:', error);
                setData({ ...mockData, reports: [] });
                setSyncError(message || 'Backend unavailable');
                setUsingMockData(true);
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshData();
    }, []);

    return (
        <WorkspaceContext.Provider value={{ ...data, loading, refreshData, syncError, usingMockData }}>
            {children}
        </WorkspaceContext.Provider>
    );
}
