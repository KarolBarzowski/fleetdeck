import { ThemeProvider } from '@providers/theme-provider';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router';
import ApplicationRoutes from '@routes/Routes';
import { store } from '@store/store';
import { Toaster } from '@components/ui/sonner';
import './index.css';

const AppProviders = ({ children }: { children: React.ReactNode }) => {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <Provider store={store}>
        {children}
        <Toaster />
      </Provider>
    </ThemeProvider>
  );
};

const MainRouter = () => {
  return (
    <RouterProvider
      router={createBrowserRouter([
        {
          id: 'main',
          children: ApplicationRoutes(),
        },
      ])}
    />
  );
};

const App = () => {
  return (
    <AppProviders>
      <MainRouter />
    </AppProviders>
  );
};

createRoot(document.getElementById('root')!).render(<App />);
