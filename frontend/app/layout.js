import './globals.css';

export const metadata = {
  title: {
    template: '%s | Trello',
    default: 'Trello',
  },
  description: 'Manage your projects with boards, lists, and cards. A Kanban-style project management tool.',
  icons: {
    icon: '/favicon.ico',
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
