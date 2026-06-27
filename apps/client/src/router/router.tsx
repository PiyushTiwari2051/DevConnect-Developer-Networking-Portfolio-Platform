import { createBrowserRouter, RouterProvider } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AppLayout } from '../components/layout/AppLayout';
import { LoginPage } from '../pages/Auth/LoginPage';
import { RegisterPage } from '../pages/Auth/RegisterPage';
import { Dashboard } from '../pages/Dashboard/Dashboard';
import { ProfilePage } from '../pages/Profile/ProfilePage';
import { DiscoveryPage } from '../pages/Discovery/DiscoveryPage';
import { ConnectionsPage } from '../pages/Connections/ConnectionsPage';
import { BlogListPage } from '../pages/Blog/BlogListPage';
import { BlogPostPage } from '../pages/Blog/BlogPostPage';
import { BlogFormPage } from '../pages/Blog/BlogFormPage';
import { NotFoundPage } from '../pages/NotFoundPage';

const router = createBrowserRouter([
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <AppLayout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'profile/:username', element: <ProfilePage /> },
          { path: 'discover', element: <DiscoveryPage /> },
          { path: 'connections', element: <ConnectionsPage /> },
          { path: 'blog', element: <BlogListPage /> },
          { path: 'blog/new', element: <BlogFormPage /> },
          { path: 'blog/:slug', element: <BlogPostPage /> },
          { path: 'blog/:slug/edit', element: <BlogFormPage /> },
        ],
      },
    ],
  },
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  { path: '*', element: <NotFoundPage /> },
]);

export function AppRouter() {
  return <RouterProvider router={router} />;
}
