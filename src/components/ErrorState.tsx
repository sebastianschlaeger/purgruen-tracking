export default function ErrorState({ message }: { message: string }) {
  return (
    <div className="px-6 py-16 text-center">
      <div className="text-4xl mb-4">🔍</div>
      <p className="text-gray-600">{message}</p>
    </div>
  );
}
