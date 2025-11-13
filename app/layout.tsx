import { AuthProvider } from '@/context/AuthContext';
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
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}