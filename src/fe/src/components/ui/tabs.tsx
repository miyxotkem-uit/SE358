import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;
export function TabsList({ className, ...props }: TabsPrimitive.List.Props) {
  return (
    <TabsPrimitive.List
      className={cn(
        "flex max-w-full gap-2 overflow-x-auto rounded-lg bg-muted p-1",
        className,
      )}
      {...props}
    />
  );
}
export function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      className={cn(
        "min-h-11 shrink-0 rounded-md px-4 font-medium text-muted-foreground disabled:opacity-50 data-[active]:bg-background data-[active]:text-brand-strong data-[active]:shadow-sm",
        className,
      )}
      {...props}
    />
  );
}
export function TabsContent({
  className,
  ...props
}: TabsPrimitive.Panel.Props) {
  return <TabsPrimitive.Panel className={cn("pt-5", className)} {...props} />;
}
