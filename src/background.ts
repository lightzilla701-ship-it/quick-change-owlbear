import OBR from "@owlbear-rodeo/sdk";
import { ID } from "./constants";

OBR.onReady(async () => {
  await OBR.contextMenu.create({
    id: `${ID}/quick-change`,
    icons: [{
      icon: "/icon.svg",
      label: "Quick Change",
      filter: {
        roles: ["GM"],
        min: 1,
        max: 1,
        permissions: ["UPDATE"],
        every: [
          { key: "type", value: "IMAGE" },
          { key: "layer", value: "CHARACTER" }
        ]
      }
    }],
    embed: {
      url: "/hud.html",
      height: 62
    },
    onClick() {}
  });
});
