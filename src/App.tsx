import React from "react";
import { DataProvider, useStore } from "@/lib/store";
import { Auth } from "@/components/Auth";
import { Dashboard } from "@/components/Dashboard";

function AppInner() {
  const { currentUser } = useStore();
  return currentUser ? <Dashboard /> : <Auth />;
}

export default function App() {
  return (
    <DataProvider>
      <AppInner />
    </DataProvider>
  );
}