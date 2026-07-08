import { Route, Routes } from "react-router-dom";
import { HomePage } from "@/routes/home-page";

export default function App() {
  return (
    <Routes>
      <Route element={<HomePage />} path="/" />
    </Routes>
  );
}
