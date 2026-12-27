"use client";

import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import { Children, type ComponentPropsWithoutRef, createContext, forwardRef, type ReactNode, useContext } from "react";
import { avatar, type AvatarVariants } from "../../generated/recipes/avatar.ts";
import { UserIcon } from "../../icons.tsx";
import { cx, withClass } from "../../utils/class-name.ts";

/** The size of the group an avatar stands in. */
const Group = createContext<AvatarVariants["size"]>(undefined);

export interface AvatarProps extends Omit<BaseAvatar.Root.Props, "children">, Omit<AvatarVariants, "badged"> {
  src?: string | undefined;
  /** Who it is. Leave it out where the name stands beside the picture: screen readers then skip it. */
  alt?: string | undefined;
  /** Shown while there is no picture: one or two letters, or an icon. @default an icon of a person */
  fallback?: ReactNode;
  /** 24px, 32px, 40px, 56px or 80px. In an `AvatarGroup` the size of the group counts. @default "medium" */
  size?: AvatarVariants["size"];
  /** `circle` for people, `squircle` for places, groups and brands. In an `AvatarGroup` all are circles. @default "circle" */
  shape?: AvatarVariants["shape"];
  /**
   * Something small in the corner, cut out of the picture. It fills a circle: an icon, or an empty element
   * with a background. Not shown in an `AvatarGroup`, where the next one lies over that corner.
   */
  badge?: ReactNode;
}

/** How long a picture may take before something is shown in its place. */
const PATIENCE = 400;

export const Avatar = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { src, alt, fallback, badge, className, ...props },
  ref,
) {
  const group = useContext(Group);
  const [variants, rest] = avatar.split(props);
  // In a group the next one lies over the corner the badge would be in.
  const badged = !!badge && !group;
  const classes = avatar({ ...variants, ...(group ? { size: group, shape: "circle" } : {}), badged });
  return (
    <BaseAvatar.Root {...rest} ref={ref} className={withClass(classes.root, className)}>
      {/* The name is on the frame, so that it is the same with a picture and without. */}
      <span className={classes.frame} {...(alt ? { role: "img", "aria-label": alt } : { "aria-hidden": true })}>
        <BaseAvatar.Fallback key={src} delay={src ? PATIENCE : 0} className={classes.fallback}>
          {fallback ?? <UserIcon />}
        </BaseAvatar.Fallback>
        {src && <BaseAvatar.Image key={`${src} image`} keepMounted src={src} alt="" draggable={false} className={classes.image} />}
      </span>
      {badged && <span className={classes.badge}>{badge}</span>}
    </BaseAvatar.Root>
  );
});

export interface AvatarGroupProps extends ComponentPropsWithoutRef<"div"> {
  /** The size of every avatar in it. @default "medium" */
  size?: AvatarVariants["size"];
  /** How many are shown. The others are counted in a `+3` at the end. @default all of them */
  max?: number | undefined;
  /** How many there are, when not all of them are given as children. @default the number of children */
  total?: number | undefined;
}

/** Avatars that overlap. Give it an `aria-label` such as `참여자 8명`. */
export const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { size = avatar.defaults.size, max, total, className, children, ...props },
  ref,
) {
  const all = Children.toArray(children);
  const shown = max === undefined ? all : all.slice(0, max);
  const others = (total ?? all.length) - shown.length;
  const classes = avatar({ size });
  return (
    <Group.Provider value={size}>
      <div role="group" {...props} ref={ref} className={cx(classes.group, className)}>
        {shown}
        {others > 0 && (
          <span className={classes.rest}>
            <bdi dir="ltr">{`+${others}`}</bdi>
          </span>
        )}
      </div>
    </Group.Provider>
  );
});
