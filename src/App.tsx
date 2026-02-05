import { Suspense } from 'react';
import './App.css'
import { createBrowserRouter, RouterProvider } from "react-router-dom"
import { OrderDetails, Search } from './pages';
import { Loader } from './components';

function App() {
  const router = createBrowserRouter([
    { path: "", element: <Search /> },
    { path: ":orderID", element: <OrderDetails /> },
  ]);

  return (
    <Suspense fallback={<Loader />}>
      <RouterProvider router={router} />
    </Suspense>
  )
}

export default App
