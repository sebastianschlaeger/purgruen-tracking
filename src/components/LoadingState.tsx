export default function LoadingState() {
  return (
    <div className="px-6 py-16 text-center">
      <div className="animate-pulse space-y-4 max-w-sm mx-auto">
        <div className="h-12 w-12 bg-gray-200 rounded-full mx-auto" />
        <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto" />
        <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto" />
      </div>
    </div>
  );
}
