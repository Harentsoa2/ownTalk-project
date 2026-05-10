import { EmptyState } from "@/components/empty-state"

export const ProcessingState = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-y-8 rounded-lg border border-red-100 bg-white px-4 py-5 shadow-sm shadow-red-950/5">
      <EmptyState
        image="/processing.svg"
        title="Session completed"
        description="This session was completed, a summary will appear soon"
      />
    </div>
  )
}
