import { Suspense } from 'react';
import './App.css';
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Error, OrderDetails, Search } from './pages';
import { Loader } from './components';
import { ErrorComponent } from './pages/Error';

function App() {
  const router = createBrowserRouter([
    {
      path: "/",
      ErrorBoundary: Error,
      children: [
        { index: true, element: <Search /> },
        {
          path: ":store",
          children: [
            { path: ":orderID", element: <OrderDetails /> },
            { index: true, element: <ErrorComponent message={"Page not found"} /> }
          ]
        },
        { path: "*", element: <ErrorComponent message={"Page not found"} /> },
      ]
    }
  ]);

  return (
    <Suspense fallback={<Loader />}>
      <RouterProvider router={router} />
    </Suspense>
  );
}

export default App;
