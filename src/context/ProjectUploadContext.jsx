// src/context/ProjectUploadContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const ProjectUploadContext = createContext();

// Custom hook
export const useProjectUpload = () => {
  const context = useContext(ProjectUploadContext);
  if (!context) {
    throw new Error("useProjectUpload must be used within ProjectUploadProvider");
  }
  return context;
};

// Provider component
export const ProjectUploadProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api") + "/listings";

  // Fetch projects from backend
  const fetchProjects = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axios.get(`${API_BASE}/explore`);
      setProjects(response.data);
    } catch (err) {
      console.error("Error fetching projects:", err);
      setError(err.response?.data?.error || err.message);
    } finally {
      setLoading(false);
    }
  };

  // Upload project
  const uploadProject = async (formData) => {
    try {
      const response = await axios.post(`${API_BASE}/upload`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      const data = response.data;
      // Add new project to state
      if (data && data.id) setProjects((prev) => [data, ...prev]);
      else await fetchProjects();

      return data;
    } catch (err) {
      console.error("Error uploading project:", err);
      throw err.response?.data || err;
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  return (
    <ProjectUploadContext.Provider
      value={{
        projects,
        loading,
        error,
        fetchProjects,
        uploadProject,
      }}
    >
      {children}
    </ProjectUploadContext.Provider>
  );
};
