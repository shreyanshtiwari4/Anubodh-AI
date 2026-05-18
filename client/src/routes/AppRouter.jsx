import { createBrowserRouter, RouterProvider } from "react-router-dom";

const router = createBrowserRouter([
  {
    path: "/",
    element: <div>Home Page</div>,
  },
]);

function AppRouter() {
  return <RouterProvider router={router} />;
}

export default AppRouter;