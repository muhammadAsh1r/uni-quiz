import { AuthProvider } from '@/context/AuthContext';
import { ToastProvider } from '@/context/ToastContext';
import DashboardLayout from '@/components/layout/DashboardLayout';
import './globals.css';

export const metadata = {
  title: 'University Quiz App',
  description: 'Quiz management system for universities',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>
          <ToastProvider>
            <DashboardLayout>
              {children}
            </DashboardLayout>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}