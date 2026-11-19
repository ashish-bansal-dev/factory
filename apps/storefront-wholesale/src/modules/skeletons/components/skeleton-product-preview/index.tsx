import React from "react"

const SkeletonProductPreview = () => {
  return (
    <div className="animate-pulse rounded-xl bg-white border border-stone-200 overflow-hidden flex flex-col justify-between">
      <div className="aspect-[4/5] w-full bg-stone-100" />
      <div className="p-3 flex flex-col gap-2">
        <div className="w-1/3 h-3 bg-stone-200 rounded" />
        <div className="w-full h-4 bg-stone-100 rounded" />
        <div className="pt-2 border-t border-stone-100 flex justify-between items-center">
          <div className="w-1/2 h-4 bg-stone-200 rounded" />
          <div className="w-1/4 h-3 bg-stone-100 rounded" />
        </div>
        <div className="w-full h-7 bg-stone-100 rounded-lg mt-1" />
      </div>
    </div>
  )
}

export default SkeletonProductPreview
