import { useId } from 'react';
import { SpeciesPortrait } from '@/shared/components/game/SpeciesPortrait';
import { Button } from '@/shared/components/ui/button';
import { Field, FieldError, FieldLabel } from '@/shared/components/ui/field';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select';
import { useStarterRegions } from '../../hooks/useStarterRegions';

type StarterSelectProps = {
  errorMessage?: string;
  value?: string;
  onValueChange: (value: string) => void;
};

export function StarterSelect({
  errorMessage,
  value,
  onValueChange,
}: StarterSelectProps) {
  const starters = useStarterRegions();

  const selectId = useId();

  return (
    <Field
      data-test="starter-select"
      data-invalid={!!errorMessage}
    >
      <FieldLabel htmlFor={selectId}>Choose your starter</FieldLabel>
      <Select
        value={value ?? ''}
        onValueChange={onValueChange}
        name="starter"
        disabled={starters.isLoading || starters.hasFailed}
      >
        <SelectTrigger
          className="w-full"
          id={selectId}
          data-test="starter-select__starter-select"
          aria-invalid={!!errorMessage}
        >
          <SelectValue
            placeholder={
              starters.isLoading ? 'Loading starters...' : 'Choose a starter'
            }
          />
        </SelectTrigger>
        <SelectContent>
          {starters.data?.map((region) => (
            <SelectGroup key={region.name}>
              <SelectLabel>{region.name}</SelectLabel>
              {region.starters.map((starter) => (
                <SelectItem
                  key={starter.slug}
                  value={starter.slug}
                  data-test={`starter-select__starter-${starter.slug}-item`}
                >
                  <SpeciesPortrait
                    className="size-6"
                    aria-hidden="true"
                    url={starter.portrait}
                    name={starter.name}
                  />{' '}
                  {starter.name}
                </SelectItem>
              ))}
            </SelectGroup>
          ))}
        </SelectContent>
      </Select>
      {starters.hasFailed ? (
        <FieldError
          className="flex items-center justify-between gap-2"
          data-test="starter-select__load-error"
        >
          The starters could not be loaded.{' '}
          <Button
            type="button"
            size="sm"
            variant="outline"
            data-test="starter-select__retry-button"
            onClick={() => starters.retry()}
          >
            Try again
          </Button>
        </FieldError>
      ) : null}
      {errorMessage ? <FieldError>{errorMessage}</FieldError> : null}
    </Field>
  );
}
