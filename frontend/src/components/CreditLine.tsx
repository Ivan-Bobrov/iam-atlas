import { cn } from "@/lib/utils"

type CreditLineProps = {
  className?: string
}

const linkClassName =
  "rounded-sm underline underline-offset-2 outline-none hover:decoration-2 focus-visible:ring-3 focus-visible:ring-ring/30"

export function CreditLine({ className }: CreditLineProps) {
  return (
    <p className={cn("text-[0.6875rem] leading-4", className)}>
      IAM Atlas by Ivan Borisovič Bobrov ·{" "}
      <a
        className={linkClassName}
        href="https://www.apache.org/licenses/LICENSE-2.0"
        rel="noreferrer"
        target="_blank"
      >
        Apache 2.0
      </a>{" "}
      ·{" "}
      <a
        className={linkClassName}
        href="https://github.com/Ivan-Bobrov/iam-atlas"
        rel="noreferrer"
        target="_blank"
      >
        Source code
      </a>
    </p>
  )
}
