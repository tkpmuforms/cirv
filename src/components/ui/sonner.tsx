import { useTheme } from "next-themes"
import { Toaster as Sonner } from "sonner"

type ToasterProps = React.ComponentProps<typeof Sonner>

const Toaster = ({ ...props }: ToasterProps) => {
  const { theme = "system" } = useTheme()

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      className="toaster group"
      toastOptions={{
        classNames: {
          toast:
            "group toast group-[.toaster]:bg-white group-[.toaster]:text-primary group-[.toaster]:border-border group-[.toaster]:shadow-lg dark:group-[.toaster]:bg-primary dark:group-[.toaster]:text-white",
          description: "group-[.toast]:text-primary/70 dark:group-[.toast]:text-white/70",
          actionButton:
            "group-[.toast]:bg-primary group-[.toast]:text-white dark:group-[.toast]:bg-white dark:group-[.toast]:text-primary",
          cancelButton:
            "group-[.toast]:bg-primary-light group-[.toast]:text-primary",
          title: "group-[.toast]:text-primary dark:group-[.toast]:text-white font-semibold",
        },
      }}
      {...props}
    />
  )
}

export { Toaster }