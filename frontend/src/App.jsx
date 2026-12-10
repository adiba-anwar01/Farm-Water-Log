import { Link, Route, Routes } from "react-router-dom";
import Layout from "@/components/Layout";
import { EmptyState } from "@/components/StatusMessages";
import AddReadingsPage from "@/pages/AddReadingsPage";
import FarmDetailPage from "@/pages/FarmDetailPage";
import FarmsListPage from "@/pages/FarmsListPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<FarmsListPage />} />
        <Route path="/farms/:farmId" element={<FarmDetailPage />} />
        <Route path="/farms/:farmId/readings/new" element={<AddReadingsPage />} />
        <Route
          path="*"
          element={
            <EmptyState title="Page not found">
              <Link to="/" className="text-sky-700 hover:underline">
                Go to farms
              </Link>
            </EmptyState>
          }
        />
      </Route>
    </Routes>
  );
}
