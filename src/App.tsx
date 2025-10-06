import { GhibliCalculator } from './components/GhibliCalculator';

export default function App() {
  return (
    <div className="size-full min-h-screen bg-gradient-to-br from-stone-100 via-slate-100 to-neutral-200 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl text-stone-700 mb-2">
            Enchanted Calculator
          </h1>
          <p className="text-stone-600">A magical computing companion</p>
        </div>
        <GhibliCalculator />
      </div>
    </div>
  );
}