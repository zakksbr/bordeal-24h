"use client";
import {
  Container,
  HelpCircle,
  LayersTwo01,
  LogOut01,
  Moon01,
  Settings01,
  User01,
} from "@untitledui/icons";
import type { Selection } from "react-aria-components";
import { Button as AriaButton, SubmenuTrigger } from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { Button } from "@/components/base/buttons/button";
import { Dropdown } from "@/components/base/dropdown/dropdown";
import { cx } from "@/utils/cx";
import { AvatarLabelGroup } from "@/components/base/avatar/avatar-label-group";

interface UserAvatarProps {
  firstname: string;
  lastname: string;
  email: string;
  avatar: string;
}

const UserAvatar = () => {
  return (
    <Dropdown.Root>
      <AriaButton
        className={({ isPressed, isFocusVisible }) =>
          cx(
            "group relative inline-flex cursor-pointer rounded-full outline-offset-2 outline-focus-ring",
            (isPressed || isFocusVisible) && "outline-2",
          )
        }
      >
        <Avatar
          alt="Olivia Rhye"
          src="https://www.untitledui.com/images/avatars/olivia-rhye?fm=webp&q=80"
          size="sm"
        />
      </AriaButton>

      <Dropdown.Popover className="w-60 bg-white">
        <div className="flex gap-3 border-b border-secondary p-3">
          <AvatarLabelGroup
            size="md"
            src="https://www.untitledui.com/images/avatars/olivia-rhye?fm=webp&q=80"
            status="online"
            title="Olivia Rhye"
            subtitle="olivia@untitledui.com"
          />
        </div>
        <Dropdown.Menu>
          <Dropdown.Item icon={User01}>
            <p className="text-black">View profile</p>
          </Dropdown.Item>
          <Dropdown.Item icon={Settings01}>
            <p className="text-black">Settings</p>
          </Dropdown.Item>

          <Dropdown.Item icon={LayersTwo01}>
            <p className="text-black">Changelog</p>
          </Dropdown.Item>

          <Dropdown.Item icon={Container}>
            <p className="text-black">API</p>
          </Dropdown.Item>
        </Dropdown.Menu>
        <div className="flex flex-col gap-3 p-3">
          <Button
            size="xs"
            color="secondary"
            iconLeading={LogOut01}
            className="text-center"
          >
            Sign out
          </Button>
        </div>
      </Dropdown.Popover>
    </Dropdown.Root>
  );
};

export default UserAvatar;
