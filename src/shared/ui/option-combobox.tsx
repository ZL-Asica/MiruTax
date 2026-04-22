import * as React from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/shared/ui/combobox"
import {
  matchesOptionComboboxQuery,
  resolveOptionComboboxOpenChange,
  shouldOpenOptionComboboxFromInputClick,
  type OptionComboboxOption,
} from "@/shared/ui/option-combobox.logic"

interface OptionComboboxProps {
  options: OptionComboboxOption[]
  value: string
  onChange: (value: string) => void
  placeholder: string
  disabled?: boolean
}

export function OptionCombobox({
  options,
  value,
  onChange,
  placeholder,
  disabled = false,
}: OptionComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const selectedOption = options.find(option => option.value === value) ?? null

  return (
    <Combobox
      autoHighlight
      open={open}
      filter={matchesOptionComboboxQuery}
      items={options}
      itemToStringLabel={option => option?.label ?? ''}
      itemToStringValue={option => option?.value ?? ''}
      onOpenChange={nextOpen => setOpen(resolveOptionComboboxOpenChange(disabled, nextOpen))}
      onValueChange={(option) => {
        onChange(option?.value ?? "")
      }}
      value={selectedOption}
    >
      <ComboboxInput
        disabled={disabled}
        onWrapperClick={() => {
          if (shouldOpenOptionComboboxFromInputClick(disabled)) {
            setOpen(true)
          }
        }}
        placeholder={placeholder}
        showClear={value.length > 0}
      />
      <ComboboxContent>
        <ComboboxEmpty>No matches found.</ComboboxEmpty>
        <ComboboxList>
          {(option: OptionComboboxOption) => (
            <ComboboxItem key={option.value} value={option}>
              <span className="truncate">{option.label}</span>
              <span className="ml-auto text-xs text-muted-foreground">
                {option.value}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
