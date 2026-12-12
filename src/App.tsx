import { Navigate, Route, Routes } from 'react-router-dom'
import { Shell } from './components/Shell'
import { Toast } from './components/Toast'
import { Home } from './pages/student/Home'
import { CoursePage } from './pages/student/CoursePage'
import { Checkout } from './pages/student/Checkout'
import { Learn } from './pages/student/Learn'
import { MyCourses } from './pages/student/MyCourses'
import { SignIn } from './pages/student/SignIn'
import { AdminShell } from './pages/admin/AdminShell'
import { AdminLogin } from './pages/admin/AdminLogin'
import { AdminOverview } from './pages/admin/AdminOverview'
import { AdminCourses } from './pages/admin/AdminCourses'
import { AdminCourseEditor } from './pages/admin/AdminCourseEditor'
import { AdminStudents } from './pages/admin/AdminStudents'
import { AdminRevenue } from './pages/admin/AdminRevenue'

export default function App() {
  return (
    <>
      <Routes>
        <Route element={<Shell />}>
          <Route index element={<Home />} />
          <Route path="course/:slug" element={<CoursePage />} />
          <Route path="checkout/:slug" element={<Checkout />} />
          <Route path="learn/:slug" element={<Learn />} />
          <Route path="learn/:slug/:lessonId" element={<Learn />} />
          <Route path="my" element={<MyCourses />} />
          <Route path="signin" element={<SignIn />} />
        </Route>

        <Route path="admin/login" element={<AdminLogin />} />
        <Route path="admin" element={<AdminShell />}>
          <Route index element={<AdminOverview />} />
          <Route path="courses" element={<AdminCourses />} />
          <Route path="courses/:courseId" element={<AdminCourseEditor />} />
          <Route path="students" element={<AdminStudents />} />
          <Route path="revenue" element={<AdminRevenue />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toast />
    </>
  )
}
