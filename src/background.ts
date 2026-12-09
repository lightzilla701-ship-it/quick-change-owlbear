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
        // Todos os tipos de imagem do Owlbear: mapas, props, montarias,
        // personagens, anexos e notas.
        every: [
          { key: "type", value: "IMAGE" }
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
