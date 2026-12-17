
import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Store and retrieve edit tokens locally
export const saveEditToken = (id, token) => {
  localStorage.setItem(`callsheet_edit_${id}`, token);
};

export const getEditToken = (id) => {
  return localStorage.getItem(`callsheet_edit_${id}`);
};

export const removeEditToken = (id) => {
  localStorage.removeItem(`callsheet_edit_${id}`);
};

// Get all call sheets
export const getAllSheets = async () => {
  const response = await API.get('/sheets');
  return response.data;
};

// Create a new sheet
export const createSheet = async (data) => {
  const response = await API.post('/sheets', data);
  return response.data;
};

// Get a sheet (public)
export const getSheet = async (id) => {
  const response = await API.get(`/sheets/${id}`);
  return response.data;
};

// Update a sheet (protected)
export const updateSheet = async (id, data) => {
  const token = getEditToken(id);

  if (!token) {
    throw new Error('Edit token not found in this browser. You need your original edit key.');
  }

  const response = await API.put(`/sheets/${id}`, data, {
    headers: {
      'x-edit-token': token
    }
  });

  return response.data;
};

// Delete a sheet (protected)
export const deleteSheet = async (id) => {
  const token = getEditToken(id);

  if (!token) {
    throw new Error('Edit token not found in this browser. You need your original edit key.');
  }

  const response = await API.delete(`/sheets/${id}`, {
    headers: {
      'x-edit-token': token
    }
  });

  return response.data;
};
