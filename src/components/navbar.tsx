import { useState } from "react";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";

import { GitHubLogoIcon } from "@radix-ui/react-icons";
import { buttonVariants } from "./ui/button";
import { Menu } from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { LangToggle } from "@/components/lang-toggle";
import { useLang } from "@/components/lang-provider";

export function Navbar() {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const { t } = useLang();
  const GITHUB_URL = "https://github.com/RedDeadDepresso/kk-authors";

  return (
    <header className="border-b top-0 z-40 w-full bg-white dark:border-b-slate-700 dark:bg-background">
      <NavigationMenu className="mx-auto">
        <NavigationMenuList className="container h-14 px-4 w-screen flex justify-between ">
          <NavigationMenuItem className="font-bold flex">
            <a
              rel="noreferrer noopener"
              href={import.meta.env.BASE_URL}
              className="ml-2 font-bold text-xl flex items-center gap-2"
            >
              <img
                src={`${import.meta.env.BASE_URL}favicon.svg`}
                alt=""
                className="size-8"
              />
              KK Authors
            </a>
          </NavigationMenuItem>

          {/* mobile */}
          <span className="flex md:hidden gap-1">
            <LangToggle />
            <ModeToggle />

            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger className="px-2">
                <Menu
                  className="flex md:hidden h-5 w-5"
                  onClick={() => setIsOpen(true)}
                >
                  <span className="sr-only">{t("nav.menu")}</span>
                </Menu>
              </SheetTrigger>

              <SheetContent side={"left"}>
                <SheetHeader>
                  <SheetTitle className="font-bold text-xl flex items-center gap-2">
                    <img
                      src={`${import.meta.env.BASE_URL}favicon.svg`}
                      alt=""
                      className="size-8"
                    />
                    KK Authors
                  </SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col justify-center items-center gap-2 mt-4">
                  <a
                    rel="noreferrer noopener"
                    href={GITHUB_URL}
                    target="_blank"
                    className={`w-27.5 border ${buttonVariants({
                      variant: "outline",
                    })}`}
                  >
                    <GitHubLogoIcon className="mr-2 w-5 h-5" />
                    Github
                  </a>
                </nav>
              </SheetContent>
            </Sheet>
          </span>

          {/* desktop */}
          <nav className="hidden md:flex gap-2"></nav>

          <div className="hidden md:flex gap-2">
            <a
              rel="noreferrer noopener"
              href={GITHUB_URL}
              target="_blank"
              className={`border ${buttonVariants({ variant: "outline" })}`}
            >
              <GitHubLogoIcon className="w-5 h-5" />
            </a>

            <LangToggle />
            <ModeToggle />
          </div>
        </NavigationMenuList>
      </NavigationMenu>
    </header>
  );
}
