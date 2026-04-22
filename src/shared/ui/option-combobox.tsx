import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/shared/ui/combobox"

interface OptionComboboxOption {
  label: string
  value: string
  searchTerms?: string[]
}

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
  const selectedOption = options.find(option => option.value === value) ?? null

  return (
    <Combobox
      autoHighlight
      filter={(option, query) => {
        const normalizedQuery = query.trim().toLowerCase()

        if (normalizedQuery.length === 0) {
          return true
        }

        return [
          option.label,
          option.value,
          ...(option.searchTerms ?? []),
        ].some(term => term.toLowerCase().includes(normalizedQuery))
      }}
      items={options}
      itemToStringLabel={option => option?.label ?? ''}
      itemToStringValue={option => option?.value ?? ''}
      onValueChange={(option) => {
        onChange(option?.value ?? "")
      }}
      value={selectedOption}
    >
      <ComboboxInput
        disabled={disabled}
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
