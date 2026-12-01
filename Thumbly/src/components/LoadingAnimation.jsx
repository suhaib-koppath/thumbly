import React from "react";

function LoadingAnimation({title="Loading more services..."}) {
  return (
    <div className="flex h-[70vh] items-center justify-center gap-2 py-4 text-sm text-gray-600">
      <span className="h-8 w-8 animate-spin rounded-full border-3 border-gray-300 border-t-blue-600" />
      <span className="text-md" >{title}</span>
    </div>
  );
}

export default LoadingAnimation;
