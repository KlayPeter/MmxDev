import React from 'react';
import { Navigate } from 'react-router-dom';

/** Legacy route redirect: AI skills are integrated into /projects and /ai/:id */
const AISkills: React.FC = () => <Navigate to="/projects" replace />;

export default AISkills;
