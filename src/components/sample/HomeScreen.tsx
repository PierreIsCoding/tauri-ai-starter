import { useState } from "react";
import { toast } from "sonner";
import { ConfirmDialog } from "@/components/layout/ConfirmDialog";
import { ScreenHeader } from "@/components/layout/ScreenHeader";
import { TabList } from "@/components/layout/TabList";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type HomeTab = "controls" | "about";

/** Placeholder Home screen: shows the shadcn/ui style with the theme's colours. */
export function HomeScreen() {
  const [tab, setTab] = useState<HomeTab>("controls");
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="max-w-3xl">
      <ScreenHeader title="Home" subtitle="Placeholder content: replace it with your app." />
      <div className="flex flex-col gap-4">
        <TabList
          tabs={[
            { tab: "controls", label: "Controls" },
            { tab: "about", label: "About" },
          ]}
          tab={tab}
          onChange={setTab}
        />

        {tab === "controls" ? (
          <Card>
            <CardHeader>
              <CardTitle>Components</CardTitle>
              <CardDescription>
                shadcn/ui components on the theme variables in <code>src/index.css</code>.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-5">
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => toast.success("Default button")}>Default</Button>
                <Button variant="outline">Outline</Button>
                <Button variant="ghost">Ghost</Button>
                <Button variant="destructive" onClick={() => setConfirming(true)}>
                  Destructive
                </Button>
              </div>
              <div className="flex max-w-sm flex-col gap-2">
                <Label htmlFor="home-input">Input</Label>
                <Input id="home-input" placeholder="Type something" />
              </div>
              <div className="flex items-center gap-2">
                <Checkbox id="home-checkbox" />
                <Label htmlFor="home-checkbox">Checkbox</Label>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>About this template</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-2 text-sm text-muted-foreground">
              <p>
                Pick an item in the left panel to see it here, in a preview tab (italic), and its
                details on the right. Double-click it (or press Enter) to keep its tab.
              </p>
              <p>
                Panel widths, the open tabs, the right panel and the light or dark look are
                remembered in <code>config.json</code>.
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      <ConfirmDialog
        open={confirming}
        title="Delete something?"
        description="This is a placeholder: nothing is deleted."
        confirmLabel="Delete"
        onCancel={() => setConfirming(false)}
        onConfirm={() => {
          setConfirming(false);
          toast("Nothing was deleted.");
        }}
      />
    </div>
  );
}
