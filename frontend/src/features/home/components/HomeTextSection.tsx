import { type ReactNode } from "react"

type HomeTextSectionProps = {
  children: ReactNode
  title: string
}

export function HomeTextSection({ children, title }: HomeTextSectionProps) {
  return (
    <section className="flex w-full max-w-[930px] flex-col gap-5 border-t border-border py-5 md:flex-row md:items-start md:justify-center">
      <h2 className="flex-1 text-xl leading-7 font-medium text-muted-foreground md:max-w-[350px]">
        {title}
      </h2>
      <div className="flex-1 text-base leading-[26px] text-foreground md:max-w-[750px] md:text-justify">
        {children}
      </div>
    </section>
  )
}
