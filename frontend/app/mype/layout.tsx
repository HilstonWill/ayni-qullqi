import { ModoBar } from "@/components/mype/ModoBar";
import { MypeNav } from "@/components/mype/MypeNav";
import { Transicion } from "@/components/Transicion";

export default function MypeLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto max-w-7xl px-3 pb-28 pt-4 sm:pb-10 sm:px-6">
      <div className="mb-4 grid gap-2">
        <ModoBar />
        <MypeNav />
      </div>
      <Transicion seccion="mype">{children}</Transicion>
    </main>
  );
}
