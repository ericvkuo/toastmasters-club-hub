import { Routes, Route } from 'react-router-dom'
import Layout from '@/components/Layout'
import ProtectedRoute from '@/components/ProtectedRoute'
import Landing from '@/pages/Landing'
import Officers from '@/pages/Officers'
import Members from '@/pages/Members'
import Agenda from '@/pages/Agenda'
import Join from '@/pages/Join'
import Login from '@/pages/Login'
import Member from '@/pages/Member'
import NotFound from '@/pages/NotFound'
import AdminLayout from '@/pages/admin/AdminLayout'
import AdminHome from '@/pages/admin/AdminHome'
import PlanningGrid from '@/pages/admin/PlanningGrid'
import MeetingsList from '@/pages/admin/MeetingsList'
import MeetingBuilder from '@/pages/admin/MeetingBuilder'
import Roster from '@/pages/admin/Roster'
import ClubSettings from '@/pages/admin/ClubSettings'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Public */}
        <Route path="/" element={<Landing />} />
        <Route path="/officers" element={<Officers />} />
        <Route path="/members" element={<Members />} />
        <Route path="/agenda" element={<Agenda />} />
        <Route path="/join" element={<Join />} />
        <Route path="/login" element={<Login />} />

        {/* Member */}
        <Route
          path="/me"
          element={
            <ProtectedRoute minRole="member">
              <Member />
            </ProtectedRoute>
          }
        />

        {/* Officer admin */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute minRole="officer">
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminHome />} />
          <Route path="planning" element={<PlanningGrid />} />
          <Route path="meetings" element={<MeetingsList />} />
          <Route path="meetings/:id" element={<MeetingBuilder />} />
          <Route path="roster" element={<Roster />} />
          <Route path="club" element={<ClubSettings />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
