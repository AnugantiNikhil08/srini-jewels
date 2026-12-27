export default function Skeleton({ cards = 8 }: { cards?: number }) {
  return (
    <div role="status" aria-label="Loading" className="my-8 animate-pulse grid grid-cols-2 md:grid-cols-4 gap-6">
      {Array.from({ length: cards }, (_, i) => <div key={i} className="aspect-[3/4] rounded-lg bg-gray-200" />)}
    </div>
  );
}
