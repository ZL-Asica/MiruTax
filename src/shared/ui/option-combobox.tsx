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
  optionComboboxEmptyValue,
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
  emptyOptionLabel?: string
}

export function OptionCombobox({
  options,
  value,
  onChange,
  placeholder,
  disabled = false,
  emptyOptionLabel,
}: OptionComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const resolvedOptions = React.useMemo(() => (
    emptyOptionLabel === undefined
      ? options
      : [
          {
            label: emptyOptionLabel,
            searchTerms: [emptyOptionLabel],
            value: optionComboboxEmptyValue,
          },
          ...options,
        ]
  ), [emptyOptionLabel, options])
  const selectedOption = value.length === 0 && emptyOptionLabel !== undefined
    ? resolvedOptions[0] ?? null
    : resolvedOptions.find(option => option.value === value) ?? null

  return (
    <Combobox
      autoHighlight
      open={open}
      filter={matchesOptionComboboxQuery}
      items={resolvedOptions}
      itemToStringLabel={option => option?.label ?? ''}
      itemToStringValue={option => option?.value ?? ''}
      onOpenChange={nextOpen => setOpen(resolveOptionComboboxOpenChange(disabled, nextOpen))}
      onValueChange={(option) => {
        onChange(option?.value === optionComboboxEmptyValue ? "" : option?.value ?? "")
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
