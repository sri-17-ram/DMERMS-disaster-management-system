import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import axios from 'axios';
import axiosInstance, { setAccessToken } from '../services/axiosInstance';
import OneSignal from 'react-onesignal';

const AuthContext = createContext(null);
const API = process.env.REACT_APP_API_URL || '/api/v1';

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const intervalRef = useRef(null);

    useEffect(() => {
        const trySilentRefresh = async () => {
            try {
                const res = await axios.post(
                    `${API}/auth/refresh`,
                    {},
                    { withCredentials: true }
                );
                const payload = res.data?.data || res.data;
                if (payload?.accessToken) {
                    setAccessToken(payload.accessToken);
                    setUser(payload.user);
                    startRefreshInterval();
                }
            } catch {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };
        trySilentRefresh();
        return () => clearInterval(intervalRef.current);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    useEffect(() => {
        if (user) {
            initOneSignal();
        }
    }, [user]);

    const initOneSignal = async () => {
        try {
            await OneSignal.init({
                appId: process.env.REACT_APP_ONESIGNAL_APP_ID || "f3df5677-71d8-4eb4-b91a-30715a4d37fa",
                allowLocalhostAsSecureOrigin: true
            });
            await OneSignal.Slidedown.promptPush();
            
            const subscriptionId = OneSignal.User.PushSubscription.id;
            if (subscriptionId) {
                await axiosInstance.post('/notifications/register', {
                    subscriptionId: subscriptionId,
                    platform: 'WEB',
                    browser: navigator.userAgent
                });
            }
        } catch (error) {
            console.error('OneSignal Init Error:', error);
        }
    };

    const startRefreshInterval = () => {
        clearInterval(intervalRef.current);
        intervalRef.current = setInterval(async () => {
            try {
                const res = await axios.post(`${API}/auth/refresh`, {}, { withCredentials: true });
                const payload = res.data?.data || res.data;
                if (payload?.accessToken) setAccessToken(payload.accessToken);
            } catch {
                logout();
            }
        }, 13 * 60 * 1000);
    };

    const login = async (email, password) => {
        const res = await axiosInstance.post('/auth/login', { email, password });
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
        startRefreshInterval();
        return res.data.user;
    };

    const verifyOtp = async (phoneNumber, otp) => {
        const res = await axiosInstance.post('/auth/verify-otp', { phoneNumber, otp });
        setAccessToken(res.data.accessToken);
        setUser(res.data.user);
        startRefreshInterval();
        return res.data.user;
    };

    const logout = async () => {
        try { await axiosInstance.post('/auth/logout'); } catch {}
        setAccessToken(null);
        setUser(null);
        clearInterval(intervalRef.current);
    };

    if (loading) return (
        <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            height: '100vh', background: 'var(--bg-base)',
            color: 'var(--text-secondary)', fontFamily: 'Inter, sans-serif', fontSize: '14px'
        }}>
            Starting DMERMS...
        </div>
    );

    const hasAnyRole = (roles) => user && roles.includes(user.role);
    const isAdmin = () => hasAnyRole(['SUPER_ADMIN', 'ADMIN']);
    const isSuperAdmin = () => hasAnyRole(['SUPER_ADMIN']);
    const isDistrictOfficer = () => hasAnyRole(['DISTRICT_OFFICER']);
    const isRescueTeam = () => hasAnyRole(['RESCUE_TEAM', 'RESCUE_TEAM_COORDINATOR']);
    const isVolunteer = () => hasAnyRole(['VOLUNTEER', 'FIELD_AGENT']);
    const isShelterManager = () => hasAnyRole(['SHELTER_MANAGER']);

    return (
        <AuthContext.Provider value={{ 
            user, login, logout, verifyOtp, setUser, 
            hasAnyRole, isAdmin, isSuperAdmin, 
            isDistrictOfficer, isRescueTeam, isVolunteer, isShelterManager 
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
