import type { ReactNode } from "react";
import { Bell, Copy, Pipette, Plus, Search, Settings, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { ThemeToggleButton, ThemeToggleButton2 } from "@/components/theme/theme-toggle";
import MacHeaderButton from "@/components/window-controls/mac-header-button";
import WindowsHeaderButton from "@/components/window-controls/windows-header-button";
import GradientIcon from "@/components/icons/gradient-icon";
import { BlenderIcon, CSSIcon, TailwindIcon } from "@/components/icons/custom-icon";
import { DragDots } from "@/components/drag-and-drop/drag-dots";

/**
 * Dev-only gallery of the shared components, instead of Storybook. Open it with Cmd/Ctrl+Shift+K
 * (see app/dev-shortcuts.ts). When you add a component to src/components, add a section here.
 */

const variants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;
const sizes = ["xs", "sm", "default", "lg"] as const;
const iconSizes = ["icon-xs", "icon-sm", "icon", "icon-lg"] as const;

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="flex flex-col gap-2 border-b border-border pb-4">
    <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{title}</h2>
    {children}
  </section>
);

const Row = ({ children }: { children: ReactNode }) => <div className="flex flex-wrap items-center gap-2">{children}</div>;

const ComponentsGallery = () => (
  <div className="flex-1 overflow-auto p-3 flex flex-col gap-4 bg-background">
    <h1 className="text-sm font-semibold">Components</h1>

    <Section title="Button: variants">
      <Row>
        {variants.map((variant) => (
          <Button key={variant} variant={variant}>
            {variant}
          </Button>
        ))}
      </Row>
    </Section>

    <Section title="Button: sizes">
      <Row>
        {sizes.map((size) => (
          <Button key={size} size={size}>
            <Plus /> {size}
          </Button>
        ))}
      </Row>
      <Row>
        {iconSizes.map((size) => (
          <Button key={size} size={size} variant="outline" aria-label={size}>
            <Settings />
          </Button>
        ))}
      </Row>
      <Row>
        <Button disabled>Disabled</Button>
        <Button variant="outline" disabled>
          Disabled
        </Button>
      </Row>
    </Section>

    <Section title="Inputs">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="gallery-input">Label + Input</Label>
        <Input id="gallery-input" placeholder="#3b82f6" />
      </div>
      <Input placeholder="Disabled" disabled />
      <Input placeholder="Invalid" aria-invalid />
      <InputGroup>
        <InputGroupAddon>
          <Search />
        </InputGroupAddon>
        <InputGroupInput placeholder="Input group" />
        <InputGroupAddon align="inline-end">
          <InputGroupButton size="icon-xs" aria-label="Pick color">
            <Pipette />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      <Textarea placeholder="Textarea" />
      <Row>
        <Checkbox id="gallery-check" defaultChecked />
        <Label htmlFor="gallery-check">Checkbox</Label>
        <Checkbox disabled />
      </Row>
    </Section>

    <Section title="Overlays">
      <Row>
        <Tooltip>
          <TooltipTrigger render={<Button variant="outline">Tooltip</Button>} />
          <TooltipContent>Copy color</TooltipContent>
        </Tooltip>

        <Popover>
          <PopoverTrigger render={<Button variant="outline">Popover</Button>} />
          <PopoverContent>
            <PopoverHeader>
              <PopoverTitle>Popover title</PopoverTitle>
              <PopoverDescription>Some description text.</PopoverDescription>
            </PopoverHeader>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger render={<Button variant="outline">Dropdown</Button>} />
          <DropdownMenuContent>
            <DropdownMenuGroup>
              <DropdownMenuLabel>Actions</DropdownMenuLabel>
              <DropdownMenuItem>
                <Copy /> Copy <DropdownMenuShortcut>⌘C</DropdownMenuShortcut>
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Bell /> Notify
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuItem variant="destructive">
              <Trash2 /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </Row>

      <ContextMenu>
        <ContextMenuTrigger className="flex h-16 items-center justify-center rounded-md border border-dashed text-xs text-muted-foreground">
          Right-click here (context menu)
        </ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>
            <Copy /> Copy <ContextMenuShortcut>⌘C</ContextMenuShortcut>
          </ContextMenuItem>
          <ContextMenuSeparator />
          <ContextMenuItem variant="destructive">
            <Trash2 /> Delete
          </ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>
    </Section>

    <Section title="Theme toggles">
      <Row>
        <ThemeToggleButton />
        <ThemeToggleButton2 />
      </Row>
    </Section>

    <Section title="Window controls (live: they act on this window)">
      <Row>
        <MacHeaderButton />
        <MacHeaderButton disabledButtons={["close", "minimize", "maximize"]} />
      </Row>
      <Row>
        <WindowsHeaderButton isMaximized={false} />
        <WindowsHeaderButton isMaximized />
      </Row>
    </Section>

    <Section title="Icons">
      <Row>
        <GradientIcon size={20} />
        <TailwindIcon />
        <CSSIcon />
        <BlenderIcon />
        <div className="h-6">
          <DragDots />
        </div>
      </Row>
    </Section>

    <Section title="Window focus (app-blur:)">
      <div className="rounded-md bg-primary p-2 text-xs text-primary-foreground transition-opacity app-blur:opacity-40">
        Click another app: this box fades.
      </div>
    </Section>
  </div>
);

export default ComponentsGallery;
