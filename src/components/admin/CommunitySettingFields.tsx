import type { Community, RegistrationStatus } from '../../types';

export type AnnounceVisibility = NonNullable<Community['announceVisibility']>;

type Option<T extends string> = { value: T; label: string };

type FieldProps<T extends string> = {
  id: string;
  value: T;
  onChange: (next: T) => void;
  /** Each form styles its labels its own way. */
  labelClassName: string;
  /** Marks the label with the form's required asterisk. */
  required?: boolean;
};

const REGISTRATION_STATUSES: Option<RegistrationStatus>[] = [
  { value: 'open', label: 'Open' },
  { value: 'invite', label: 'Invite only' },
  { value: 'closed', label: 'Closed' }
];

const ANNOUNCE_VISIBILITIES: Option<AnnounceVisibility>[] = [
  { value: 'PUBLIC', label: 'Public (#announce)' },
  { value: 'PRIVATE', label: "Private (members' channel)" }
];

const SettingSelect = <T extends string>({
  label,
  options,
  id,
  value,
  onChange,
  labelClassName,
  required,
  disabled,
  describedBy
}: FieldProps<T> & {
  label: string;
  options: Option<T>[];
  disabled?: boolean;
  describedBy?: string;
}) => (
  <>
    <label htmlFor={id} data-st="meta" className={labelClassName}>
      {label}
      {required && <span className="text-[var(--st-danger)]"> *</span>}
    </label>
    <select
      id={id}
      data-st="field"
      disabled={disabled}
      value={value}
      aria-describedby={describedBy}
      onChange={(e) => onChange(e.target.value as T)}
    >
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  </>
);

export const RegistrationStatusField = (
  props: FieldProps<RegistrationStatus>
) => (
  <div>
    <SettingSelect
      {...props}
      label="Registration"
      options={REGISTRATION_STATUSES}
    />
  </div>
);

// Display the effective route while preserving the preference for open registration.
export const AnnounceVisibilityField = ({
  registrationStatus,
  ...props
}: FieldProps<AnnounceVisibility> & {
  registrationStatus: RegistrationStatus;
}) => {
  const forcedPrivate = registrationStatus !== 'open';
  const helpId = `${props.id}-help`;
  return (
    <div className="max-w-xs">
      <SettingSelect
        {...props}
        value={forcedPrivate ? 'PRIVATE' : props.value}
        disabled={forcedPrivate}
        label="Release announcements"
        options={ANNOUNCE_VISIBILITIES}
        describedBy={helpId}
      />
      <p id={helpId} data-st="meta" className="text-xs mt-1">
        Only open communities can choose where to announce releases. Invite-only
        and closed communities have members-only catalogs, so announcements
        always go to their private channel. Only members with a verified IRC
        nick can join. Switching back to public is not retroactive.
      </p>
    </div>
  );
};
