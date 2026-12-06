import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '@/components/LoginPage';
import UserLayout from '@/components/UserLayout';
import AdminLayout from '@/components/AdminLayout';
import LandingPage from '@/pages/LandingPage';
import SchoolLayout from '@/components/SchoolLayout';
import SchoolLogin from '@/pages/school/SchoolLogin';
import SchoolDashboard from '@/pages/school/SchoolDashboard';
import SchoolEnterprise from '@/pages/school/SchoolEnterprise';
import SchoolMatch from '@/pages/school/SchoolMatch';
import SchoolMessages from '@/pages/school/SchoolMessages';
import SchoolProfile from '@/pages/school/SchoolProfile';
import SchoolInstitution from '@/pages/school/SchoolInstitution';
import SchoolCareer from '@/pages/school/SchoolCareer';
import SchoolContent from '@/pages/school/SchoolContent';
import SchoolTalent from '@/pages/school/SchoolTalent';
import SchoolResearch from '@/pages/school/SchoolResearch';
import SchoolProfessor from '@/pages/school/SchoolProfessor';
import SchoolPatent from '@/pages/school/SchoolPatent';
import SchoolDataAsset from '@/pages/school/SchoolDataAsset';

import UserDashboard from '@/pages/user/UserDashboard';
import UserEnterprise from '@/pages/user/UserEnterprise';
import UserMatch from '@/pages/user/UserMatch';
import UserDataAsset from '@/pages/user/UserDataAsset';
import UserProfile from '@/pages/user/UserProfile';
import UserTalent from '@/pages/user/UserTalent';
import UserResearch from '@/pages/user/UserResearch';
import UserProfessor from '@/pages/user/UserProfessor';
import UserPatent from '@/pages/user/UserPatent';

import AdminDashboard from '@/pages/admin/AdminDashboard';
import AdminEnterprise from '@/pages/admin/AdminEnterprise';
import AdminMatch from '@/pages/admin/AdminMatch';
import AdminData from '@/pages/admin/AdminData';
import AdminAuth from '@/pages/admin/AdminAuth';
import AdminOperation from '@/pages/admin/AdminOperation';
import AdminCompliance from '@/pages/admin/AdminCompliance';
import AdminTalent from '@/pages/admin/AdminTalent';
import AdminResearch from '@/pages/admin/AdminResearch';
import AdminProfessor from '@/pages/admin/AdminProfessor';
import AdminPatent from '@/pages/admin/AdminPatent';

function App() {
  return (
    <Routes>
      {/* Landing Page */}
      <Route path="/" element={<LandingPage />} />

      {/* 登录页 */}
      <Route path="/login" element={<LoginPage />} />

      {/* 校方端 */}
      <Route path="/school/login" element={<SchoolLogin />} />
      <Route element={<SchoolLayout />}>
        <Route path="/school" element={<Navigate to="/school/dashboard" replace />} />
        <Route path="/school/dashboard" element={<SchoolDashboard />} />
        <Route path="/school/talent" element={<SchoolTalent />} />
        <Route path="/school/research" element={<SchoolResearch />} />
        <Route path="/school/professor" element={<SchoolProfessor />} />
        <Route path="/school/patent" element={<SchoolPatent />} />
        <Route path="/school/enterprise" element={<SchoolEnterprise />} />
        <Route path="/school/match" element={<SchoolMatch />} />
        <Route path="/school/messages" element={<SchoolMessages />} />
        <Route path="/school/profile" element={<SchoolProfile />} />
        <Route path="/school/institution" element={<SchoolInstitution />} />
        <Route path="/school/career" element={<SchoolCareer />} />
        <Route path="/school/content" element={<SchoolContent />} />
        <Route path="/school/dataasset" element={<SchoolDataAsset />} />
      </Route>

      {/* 用户端 */}
      <Route element={<UserLayout />}>
        <Route path="/user" element={<Navigate to="/user/dashboard" replace />} />
        <Route path="/user/dashboard" element={<UserDashboard />} />
        <Route path="/user/talent" element={<UserTalent />} />
        <Route path="/user/research" element={<UserResearch />} />
        <Route path="/user/professor" element={<UserProfessor />} />
        <Route path="/user/patent" element={<UserPatent />} />
        <Route path="/user/enterprise" element={<UserEnterprise />} />
        <Route path="/user/match" element={<UserMatch />} />
        <Route path="/user/data" element={<UserDataAsset />} />
        <Route path="/user/profile" element={<UserProfile />} />
      </Route>

      {/* 管理端 */}
      <Route element={<AdminLayout />}>
        <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/admin/enterprise" element={<AdminEnterprise />} />
        <Route path="/admin/talent" element={<AdminTalent />} />
        <Route path="/admin/research" element={<AdminResearch />} />
        <Route path="/admin/professor" element={<AdminProfessor />} />
        <Route path="/admin/patent" element={<AdminPatent />} />
        <Route path="/admin/match" element={<AdminMatch />} />
        <Route path="/admin/data" element={<AdminData />} />
        <Route path="/admin/auth" element={<AdminAuth />} />
        <Route path="/admin/operation" element={<AdminOperation />} />
        <Route path="/admin/compliance" element={<AdminCompliance />} />
      </Route>

      {/* 未匹配路由 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
