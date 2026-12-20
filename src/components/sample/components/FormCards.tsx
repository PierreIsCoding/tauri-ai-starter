import type { ReactNode } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Example, ShowcaseCard } from "@/components/sample/components/Showcase";
import type { SampleItemType } from "@/lib/sample-data";

const TYPES: SampleItemType[] = ["Document", "Spreadsheet", "Image", "Presentation"];

/** Checkbox: unchecked, checked, disabled and invalid, each with a label. */
export function CheckboxCard() {
  return (
    <ShowcaseCard title="Checkbox" file="ui/checkbox.tsx">
      <div className="grid grid-cols-2 gap-3">
        <CheckboxField id="cb-unchecked" label="Unchecked" />
        <CheckboxField id="cb-checked" label="Checked" defaultChecked />
        <CheckboxField id="cb-disabled" label="Disabled" disabled />
        <CheckboxField id="cb-invalid" label="Invalid" invalid />
      </div>
    </ShowcaseCard>
  );
}

interface CheckboxFieldProps {
  id: string;
  label: string;
  defaultChecked?: boolean;
  disabled?: boolean;
  invalid?: boolean;
}

function CheckboxField({ id, label, defaultChecked, disabled, invalid }: CheckboxFieldProps) {
  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id={id}
        defaultChecked={defaultChecked}
        disabled={disabled}
        aria-invalid={invalid || undefined}
      />
      <Label htmlFor={id}>{label}</Label>
    </div>
  );
}

/** Input: placeholder, value, disabled and invalid. */
export function InputCard() {
  return (
    <ShowcaseCard title="Input" file="ui/input.tsx">
      <Field id="input-default" label="Placeholder">
        <Input id="input-default" placeholder="Type something" />
      </Field>
      <Field id="input-value" label="With a value">
        <Input id="input-value" defaultValue="Roadmap 2027" />
      </Field>
      <Field id="input-disabled" label="Disabled" disabled>
        <Input id="input-disabled" placeholder="Not editable" disabled />
      </Field>
      <Field id="input-invalid" label="Invalid">
        <Input id="input-invalid" defaultValue="not an email" aria-invalid />
      </Field>
    </ShowcaseCard>
  );
}

/** Label: with a field, and next to a disabled field. */
export function LabelCard() {
  return (
    <ShowcaseCard title="Label" file="ui/label.tsx">
      <Field id="label-name" label="Your name">
        <Input id="label-name" placeholder="Sam" />
      </Field>
      <Field id="label-disabled" label="Disabled field" disabled>
        <Input id="label-disabled" placeholder="Not editable" disabled />
      </Field>
    </ShowcaseCard>
  );
}

/** Select: placeholder, value, disabled and invalid, with the sample types. */
export function SelectCard() {
  return (
    <ShowcaseCard title="Select" file="ui/select.tsx">
      <Example label="Placeholder, value">
        <TypeSelect />
        <TypeSelect defaultValue="Spreadsheet" />
      </Example>
      <Example label="Disabled, invalid">
        <TypeSelect disabled />
        <TypeSelect invalid />
      </Example>
    </ShowcaseCard>
  );
}

interface TypeSelectProps {
  defaultValue?: SampleItemType;
  disabled?: boolean;
  invalid?: boolean;
}

function TypeSelect({ defaultValue, disabled, invalid }: TypeSelectProps) {
  return (
    <Select defaultValue={defaultValue} disabled={disabled}>
      <SelectTrigger className="w-40" aria-label="Type" aria-invalid={invalid || undefined}>
        <SelectValue placeholder="Select a type" />
      </SelectTrigger>
      <SelectContent>
        {TYPES.map((type) => (
          <SelectItem key={type} value={type}>
            {type}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/** Textarea: placeholder, disabled and invalid. */
export function TextareaCard() {
  return (
    <ShowcaseCard title="Textarea" file="ui/textarea.tsx">
      <Field id="textarea-default" label="Placeholder">
        <Textarea id="textarea-default" placeholder="Write something" />
      </Field>
      <Field id="textarea-disabled" label="Disabled" disabled>
        <Textarea id="textarea-disabled" placeholder="Not editable" disabled />
      </Field>
      <Field id="textarea-invalid" label="Invalid">
        <Textarea id="textarea-invalid" defaultValue="Too short" aria-invalid />
      </Field>
    </ShowcaseCard>
  );
}

interface FieldProps {
  id: string;
  label: string;
  /** The field is disabled: dims the label too (`Label` reads `data-disabled` on its group). */
  disabled?: boolean;
  children: ReactNode;
}

/** A label above its field. */
function Field({ id, label, disabled, children }: FieldProps) {
  return (
    <div className="group flex flex-col gap-2" data-disabled={disabled || undefined}>
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  );
}
