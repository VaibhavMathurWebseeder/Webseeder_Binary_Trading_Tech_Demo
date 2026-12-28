import SimulationDashboard from "../../components/simulation/SimulationDashboard";
import LiveGoldPrice from "../../components/simulation/LiveGoldPrice";

export default function AdminPage() {
  return (
    <main className="min-h-screen bg-[#101722] text-white">
      <div className="p-4">
        <LiveGoldPrice />
      </div>

      <SimulationDashboard admin />
    </main>
  );
}