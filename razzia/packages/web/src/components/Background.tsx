import type { PropsWithChildren } from "react"

const Background = ({ children }: PropsWithChildren) => (
  <section className="relative flex min-h-dvh flex-col items-center justify-center px-4 py-10">
    <div className="absolute h-full max-h-svh w-full overflow-hidden">
      <div className="absolute top-[-70vmin] left-[-50vmin] min-h-[120vmin] min-w-[120vmin] rotate-20 rounded-4xl bg-primary/10" />
      <div className="absolute right-[-10vmin] bottom-[-45vmin] min-h-[75vmin] min-w-[75vmin] rotate-20 rounded-4xl bg-primary/10" />
    </div>
    {children}
  </section>
)

export default Background
