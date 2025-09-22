import UnitInput from "@/components/UnitInput";
import CabinetFitter from "@/components/CabinetFitter";

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-white via-blue-100 to-blue-200 p-10">
      <UnitInput />
      <CabinetFitter />
    </main>
  );
}
