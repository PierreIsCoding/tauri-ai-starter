import { Plus, Send, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Example, ShowcaseCard } from "@/components/sample/components/Showcase";

const VARIANTS = ["default", "outline", "secondary", "ghost", "destructive", "link"] as const;
const SIZES = ["xs", "sm", "default", "lg"] as const;
const ICON_SIZES = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const;

/** Button in every variant and size, with an icon, disabled and invalid. */
export function ButtonCard() {
  return (
    <ShowcaseCard title="Button" file="ui/button.tsx" wide>
      <Example label="Variants">
        {VARIANTS.map((variant) => (
          <Button key={variant} variant={variant} className="capitalize">
            {variant}
          </Button>
        ))}
      </Example>
      <Example label="Sizes">
        {SIZES.map((size) => (
          <Button key={size} size={size} variant="outline">
            {size}
          </Button>
        ))}
      </Example>
      <Example label="Icon sizes">
        {ICON_SIZES.map((size) => (
          <Button key={size} size={size} variant="outline" aria-label={`Settings (${size})`}>
            <Settings />
          </Button>
        ))}
      </Example>
      <Example label="With an icon, disabled, invalid">
        <Button>
          <Plus data-icon="inline-start" />
          New item
        </Button>
        <Button variant="outline">
          Send
          <Send data-icon="inline-end" />
        </Button>
        <Button disabled>Disabled</Button>
        <Button variant="outline" aria-invalid>
          Invalid
        </Button>
      </Example>
    </ShowcaseCard>
  );
}
