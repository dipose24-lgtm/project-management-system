import React, { createContext, useContext, useEffect, useState } from 'react';
import { db } from '../firebase';
import { collection, addDoc, doc, updateDoc, onSnapshot, serverTimestamp } from 'firebase/firestore';

const ProjectContext = createContext(undefined);

export const ProjectProvider = ({ children }) => {
  const [projects, setProjects] = useState([]);

  useEffect(() => {
    const projectsRef = collection(db, 'projects');

    const unsubscribe = onSnapshot(
      projectsRef,
      snapshot => {
        const liveProjects = snapshot.docs.map(docSnap => ({
          id: docSnap.id,
          ...docSnap.data(),
        }));
        setProjects(liveProjects);
      },
      error => {
        console.error('Realtime projects listener error', error);
      }
    );

    return () => unsubscribe();
  }, []);

  const addProject = async (projectData) => {
    const projectsRef = collection(db, 'projects');
    await addDoc(projectsRef, {
      name: projectData.name,
      description: projectData.description,
      startDate: projectData.startDate,
      endDate: projectData.endDate,
      status: 'Active',
      createdAt: serverTimestamp(),
      assignedManager: projectData.assignedManager || null,
    });
  };

  const updateProjectStatus = async (projectId, newStatus) => {
    const projectRef = doc(db, 'projects', projectId);
    await updateDoc(projectRef, { status: newStatus });
  };

  return (
    <ProjectContext.Provider value={{ projects, addProject, updateProjectStatus }}>
      {children}
    </ProjectContext.Provider>
  );
};

export const useProjects = () => {
  const context = useContext(ProjectContext);
  if (context === undefined) {
    throw new Error('useProjects must be used within a ProjectProvider');
  }
  return context;
};
