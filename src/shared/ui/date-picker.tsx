import { CalendarIcon } from "lucide-react"

import { Popover, PopoverContent, PopoverTrigger } from "@/shared/ui/popover"
import { Calendar } from "@/shared/ui/calendar"
import { Button } from "@/shared/ui/button"
import { cn } from "@/shared/lib/utils"
import { formatShortDate } from "@/shared/lib/formatters"
import { toDateInputValue } from "@/shared/lib/date"

interface DatePickerProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}

function parseInputDate(value: string) {
  if (value.trim().length === 0) {
    return undefined
  }

  return new Date(`${value}T12:00:00.000Z`)
}

export function DatePicker({
  value,
  onChange,
  placeholder = "Choose a date",
  disabled = false,
  className,
}: DatePickerProps) {
  const selectedDate = parseInputDate(value)

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          aria-label={selectedDate ? `Selected date ${formatShortDate(selectedDate)}` : placeholder}
          className={cn(
            "w-full justify-between rounded-xl border-input bg-background px-3 font-normal shadow-xs hover:bg-accent/60 dark:bg-input/30",
            !selectedDate && "text-muted-foreground/70",
            className
          )}
          disabled={disabled}
          type="button"
          variant="outline"
        >
          <span className="truncate">
            {selectedDate ? formatShortDate(selectedDate) : placeholder}
          </span>
          <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-0">
        <Calendar
          captionLayout="dropdown"
          mode="single"
          onSelect={(date) => {
            if (!date) {
              return
            }

            onChange(toDateInputValue(date))
          }}
          selected={selectedDate}
        />
      </PopoverContent>
    </Popover>
  )
}
