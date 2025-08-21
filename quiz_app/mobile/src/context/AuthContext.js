import React, { createContext, useState, useContext, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import { apiService } from '../services/apiService';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuthState();
  }, []);

  const checkAuthState = async () => {
    try {
      const token = await SecureStore.getItemAsync('userToken');
      if (token) {
        apiService.setAuthToken(token);
        // Verify token is still valid by making a test request
        try {
          const userData = await apiService.getUserProfile();
          setUser(userData);
        } catch (error) {
          // Token is invalid, remove it
          await SecureStore.deleteItemAsync('userToken');
          apiService.setAuthToken(null);
        }
      }
    } catch (error) {
      console.error('Error checking auth state:', error);
    }
    setLoading(false);
  };

  const login = async (username, password) => {
    try {
      const response = await apiService.login(username, password);
      const { access_token } = response;
      
      await SecureStore.setItemAsync('userToken', access_token);
      apiService.setAuthToken(access_token);
      
      const userData = await apiService.getUserProfile();
      setUser(userData);
      
      return { success: true };
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Login failed' 
      };
    }
  };

  const register = async (username, email, password) => {
    try {
      const userData = await apiService.register(username, email, password);
      
      // Auto-login after registration
      const loginResult = await login(username, password);
      return loginResult;
    } catch (error) {
      return { 
        success: false, 
        error: error.response?.data?.detail || 'Registration failed' 
      };
    }
  };

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync('userToken');
      apiService.setAuthToken(null);
      setUser(null);
    } catch (error) {
      console.error('Error during logout:', error);
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    loading
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

