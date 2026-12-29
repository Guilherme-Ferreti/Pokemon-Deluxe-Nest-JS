import { useId } from 'react';
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
  FieldTitle,
} from '@/shared/components/ui/field';
import { Spinner } from '@/shared/components/ui/spinner';
import { Switch } from '@/shared/components/ui/switch';

type XpShareSwitchProps = {
  isEnabled: boolean;
  loading: boolean;
  onChange: (isEnabled: boolean) => void;
};

export function XpShareSwitch({
  isEnabled,
  loading,
  onChange,
}: XpShareSwitchProps) {
  const switchId = useId();

  return (
    <FieldLabel
      htmlFor={switchId}
      data-test="xp-share-switch"
    >
      <Field orientation="horizontal">
        <FieldContent>
          <FieldTitle>Share XP with the whole party</FieldTitle>
          <FieldDescription>
            Turn it off to train only the Pokémon that fight.
          </FieldDescription>
        </FieldContent>
        {loading && <Spinner />}
        <Switch
          id={switchId}
          data-test="xp-share-switch__toggle-button"
          checked={isEnabled}
          disabled={loading}
          aria-busy={loading}
          onCheckedChange={(event) => onChange(event)}
        />
      </Field>
    </FieldLabel>
  );
}
