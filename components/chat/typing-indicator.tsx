export function TypingIndicator() {
  return (
    <div className="flex justify-start">
      <div
        className="bg-muted text-muted-foreground max-w-[85%] rounded-2xl rounded-bl-md px-4 py-3"
        aria-busy="true"
        aria-live="polite"
        role="status"
      >
        <span className="sr-only">Assistant is typing</span>
        <span className="inline-flex gap-1">
          <span className="bg-muted-foreground size-2 animate-bounce rounded-full [animation-delay:-0.3s]" />
          <span className="bg-muted-foreground size-2 animate-bounce rounded-full [animation-delay:-0.15s]" />
          <span className="bg-muted-foreground size-2 animate-bounce rounded-full" />
        </span>
      </div>
    </div>
  );
}
