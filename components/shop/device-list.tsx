"use client";

import { memo } from "react";
import { SelectContent, SelectGroup, SelectItem, SelectLabel } from "@/components/ui/select";
import { DEVICES } from "@/lib/trade-in";

/** Every device we have a value for, in a Select. Memoised, as it's long and never changes. */
export const DeviceList = memo(function DeviceList() {
  return (
    <SelectContent>
      {DEVICES.map((g) => (
        <SelectGroup key={g.group}>
          <SelectLabel>{g.group}</SelectLabel>
          {g.models.map((m) => (
            <SelectItem key={m.name} value={m.name}>
              {m.name}
            </SelectItem>
          ))}
        </SelectGroup>
      ))}
    </SelectContent>
  );
});
