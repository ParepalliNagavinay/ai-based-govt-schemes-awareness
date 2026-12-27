import React from 'react';
import {createRoot} from 'react-dom/client';
import {MemoryRouter} from 'react-router-dom';
import AdminWorkspace from '../../src/components/AdminWorkspace.jsx';
import '../../src/admin.css';
createRoot(document.getElementById('root')).render(
  <MemoryRouter initialEntries={['/admin/approvals']}><AdminWorkspace/></MemoryRouter>
);
