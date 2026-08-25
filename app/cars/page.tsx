import type { Metadata } from "next";
import CarConfigurator from "@/components/CarConfigurator";

export const metadata: Metadata = {
  title: "Car Configurator",
  description:
    "Pick an icon, an Audi Sport model, or a BMW M car, customize paint, wheels, wing and stance, and see accurate real-world specs.",
};

export default function CarsPage() {
  return (
    <div className="fixed inset-0 overflow-y-auto bg-[radial-gradient(circle_at_top,_#1c1e22,_#08090a_70%)] text-zinc-100">
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400/80">
            Garage
          </p>
          <h1 className="mt-1 text-3xl font-bold text-white sm:text-4xl">Car Configurator</h1>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400 sm:text-base">
            Pick a car, then customize the paint, wheels, brake calipers, rear wing and ride
            height. Every spec sheet is real — sourced from manufacturer and press data.
          </p>
        </header>
        <CarConfigurator />
        <footer className="mt-12 border-t border-zinc-900 pt-6 text-xs text-zinc-600">
          Built with Next.js + Tailwind CSS. Car silhouettes are original stylized illustrations,
          not reproductions of any manufacturer&apos;s design.
        </footer>
      </main>
    </div>
  );
}
